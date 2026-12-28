import { keyboardEmoji, photoIcon, portraitTraits } from "../src/avatar.js";
import {laterTimingError} from "../src/reminder-timing.js";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const derive = promisify(scrypt);
const hash = value => createHash("sha256").update(value).digest("hex");
const fail = (message, status = 400) => { throw Object.assign(new Error(message), {status}); };
const emailOK = value => typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
import { normalizePhone } from "../src/profile-phone.js";
export const icons = ["🌷","🐱","🐼","🌙","🍑","🦋"];
export const colors = ["#c5e2e6","#e6e6fa","#ffd9e6","#fff2d8"];
function profile(b) {
  if (!emailOK(b.email)) fail("Enter a valid email address.");
  const phone = normalizePhone(b.phone);
  if (phone === undefined) fail("Enter a phone number with its country code, such as +1 615-555-0123.");
  if ((!keyboardEmoji(b.icon) && !photoIcon(b.icon) && !portraitTraits(b.icon)) || !colors.includes(b.color)) fail("Choose an avatar and background.");
  return [b.email.trim().toLowerCase(),phone,b.icon,b.color];
}
function validateTiming(t) {
  if(!t || !Number.isInteger(t.days) || t.days<0 || t.days>365 || typeof t.time!=="string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time))fail("Choose 0–365 days before the deadline and a valid local time.");
}
function dateParts(now,zone) {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
  const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
  return {day:p.year+"-"+p.month+"-"+p.day,time:p.hour+":"+p.minute};
}
export function accounts(file, env=process.env, send=fetch) {
  mkdirSync(dirname(file),{recursive:true});
  const db=new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,phone TEXT,icon TEXT,color TEXT,salt TEXT,password TEXT);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user INTEGER,expires INTEGER);
    CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY,user INTEGER,item TEXT,action TEXT,deadline TEXT,zone TEXT,channel TEXT,destination TEXT,state TEXT DEFAULT 'scheduled',retry INTEGER DEFAULT 0,tries INTEGER DEFAULT 0,slot INTEGER DEFAULT 1,days INTEGER DEFAULT 1,time TEXT DEFAULT '09:00',UNIQUE(user,item,action,deadline,channel,slot));`);
  if (!db.prepare("PRAGMA table_info(reminders)").all().some(c => c.name === "slot")) {
    db.exec(`BEGIN IMMEDIATE;
      ALTER TABLE reminders RENAME TO old_reminders;
      CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY,user INTEGER,item TEXT,action TEXT,deadline TEXT,zone TEXT,channel TEXT,destination TEXT,state TEXT DEFAULT 'scheduled',retry INTEGER DEFAULT 0,tries INTEGER DEFAULT 0,slot INTEGER DEFAULT 1,days INTEGER DEFAULT 1,time TEXT DEFAULT '09:00',UNIQUE(user,item,action,deadline,channel,slot));
      INSERT INTO reminders(id,user,item,action,deadline,zone,channel,destination,state,retry,tries)
        SELECT id,user,item,action,deadline,zone,channel,destination,state,retry,tries FROM old_reminders;
      DROP TABLE old_reminders;
      COMMIT;`);
  }
  if (!db.prepare("PRAGMA table_info(reminders)").all().some(c=>c.name==="errorCode")) db.exec("ALTER TABLE reminders ADD COLUMN errorCode TEXT");
  if (!db.prepare("PRAGMA table_info(reminders)").all().some(c=>c.name==="updatedAt")) db.exec("ALTER TABLE reminders ADD COLUMN updatedAt INTEGER DEFAULT 0");
  db.exec(`CREATE TRIGGER IF NOT EXISTS reminder_changed AFTER UPDATE OF state ON reminders
    BEGIN UPDATE reminders SET updatedAt=unixepoch('subsec')*1000 WHERE id=NEW.id; END;`);
  const channels={email:!!(env.RESEND_API_KEY && env.REMINDER_FROM_EMAIL)};
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  const one=(sql,...args)=>db.prepare(sql).get(...args);
  const publicUser=id=>one("SELECT email,phone,icon,color FROM users WHERE id=?",id);
  let working=false;
  async function tick(now=new Date()) {
    if(working)return;
    working=true;
    try {
      for(const r of db.prepare("SELECT * FROM reminders WHERE channel='email' AND state='scheduled' AND retry<=? ORDER BY deadline").all(now.getTime())) {
        const {day,time}=dateParts(now,r.zone);
        if(day>r.deadline){run("UPDATE reminders SET state='expired' WHERE id=?",r.id);continue;}
        const prior=new Date(Date.parse(r.deadline)-r.days*86400000).toISOString().slice(0,10);
        if(day<prior || (day===prior && time<r.time) || !channels[r.channel])continue;
        if (r.slot>1 && day>prior) {
          run("UPDATE reminders SET state='skipped' WHERE id=? AND state='scheduled'",r.id);
          continue;
        }
        if(!run("UPDATE reminders SET state='sending' WHERE id=? AND state='scheduled'",r.id).changes)continue;
        const date=new Date(r.deadline).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"});
        const subject=(r.action==="return"?"📦 Return":"💫 Exchange")+" reminder · "+date;
        const title=r.action==="return"?"📦 Ready for your return?":"💫 Time for a little exchange?";
        const text=title+"\n\n"+r.item+"\nYour "+r.action+" window closes "+date+".\n\nIf you have already taken care of it, you’re all set. 😇\n⭐ Return Window";
        const safeItem=r.item.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
        const html='<div style="font:16px/1.6 Arial,sans-serif;color:#372d42;background:#fff8ed;padding:24px"><p>⭐ Return Window</p><h2>'+title+'</h2><p>Your calendar has a date with this item. Here’s when its window closes.</p><div style="background:#e3f3f1;border-radius:12px;padding:16px"><strong>'+safeItem+'</strong><br>'+r.action+' by <strong>'+date+'</strong></div><p>Already taken care of it? You’re all set. 😇</p></div>';

        try {
          const response=await send("https://api.resend.com/emails",{method:"POST",signal:AbortSignal.timeout(15000),headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"return-window-"+r.id+"-"+hash(r.destination+text).slice(0,24)},body:JSON.stringify({from:env.REMINDER_FROM_EMAIL,to:[r.destination],subject,text,html})});
          const errorCode=response.ok?null:"HTTP "+response.status;
          const retry=response.status===429 && r.tries<4;
          run("UPDATE reminders SET state=?,retry=?,tries=tries+1,errorCode=? WHERE id=?",response.ok?"accepted":retry?"scheduled":"failed",now.getTime()+300000,errorCode,r.id);
        } catch {run("UPDATE reminders SET state='unconfirmed' WHERE id=?",r.id);}
      }
    } finally {working=false;}
  }
  const attempts=new Map();
  async function handle(req,res,path) {
    const reply=(status,data)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
    try {
      const token=(req.headers.cookie||"").match(/(?:^|; )rw_session=([a-f0-9]{64})(?:;|$)/)?.[1];
      const session=token && one("SELECT user FROM sessions WHERE token=? AND expires>?",hash(token),Date.now());
      const id=session?.user;
      if(req.method==="GET" && path==="session")return reply(200,{user:id?publicUser(id):null,channels});
      if(req.method!=="POST" || req.headers["content-type"]!=="application/json" || (req.headers.origin && new URL(req.headers.origin).host!==req.headers.host))fail("Invalid request.",403);
      req.setEncoding("utf8");
      let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>96000)fail("Request too large.");}
      let b;try{b=JSON.parse(raw);}catch{fail("Invalid request.");}
      if(path==="register" || path==="login"){
        const ip=req.socket.remoteAddress;
        const a=attempts.get(ip);
        const slot=a && Date.now()<a.until?a:{count:0,until:Date.now()+600000};
        attempts.set(ip,slot);if(++slot.count>30)fail("Please try again later.",429);
        if(!emailOK(b.email)||typeof b.password!=="string"||b.password.length<8||b.password.length>128)fail("Enter an email and a password of 8–128 characters.");
        let user;
        if(path==="register"){
          const fields=profile(b),salt=randomBytes(16).toString("hex"),digest=await derive(b.password,salt,64);
          const inserted=run("INSERT OR IGNORE INTO users(email,phone,icon,color,salt,password) VALUES(?,?,?,?,?,?)",...fields,salt,digest.toString("hex"));
          if(!inserted.changes)fail("That email already has an account.",409);
          user=inserted.lastInsertRowid;
        }else{
          const u=one("SELECT * FROM users WHERE email=?",b.email.trim().toLowerCase());
          const digest=await derive(b.password,u?.salt||"absent-account",64);
          if(!u||!timingSafeEqual(digest,Buffer.from(u.password,"hex")))fail("Email or password is incorrect.",401);
          user=u.id;
        }
        const key=randomBytes(32).toString("hex");
        run("DELETE FROM sessions WHERE expires<=?",Date.now());
        run("INSERT INTO sessions VALUES(?,?,?)",hash(key),user,Date.now()+604800000);
        res.setHeader("Set-Cookie","rw_session="+key+"; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800"+(req.socket.encrypted?"; Secure":""));
        return reply(200,{user:publicUser(user),channels});
      }
      if(!id)fail("Please sign in first.",401);
      if(path==="logout"){run("DELETE FROM sessions WHERE token=?",hash(token));res.setHeader("Set-Cookie","rw_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0");return reply(200,{});}
      if(path==="profile"){
        const fields=profile(b);
        if(!run("UPDATE OR IGNORE users SET email=?,phone=?,icon=?,color=? WHERE id=?",...fields,id).changes)fail("That email is already in use.",409);
        return reply(200,{user:publicUser(id),channels});
      }
      if(path==="list")return reply(200,{rows:db.prepare("SELECT id,item,action,deadline,channel,state,days,time,zone,slot,errorCode FROM reminders WHERE user=? AND channel='email' AND (state IN ('scheduled','sending') OR (date(deadline, printf('-%d days',days)),time,zone)=(SELECT date(deadline, printf('-%d days',days)),time,zone FROM reminders WHERE user=? AND channel='email' AND state NOT IN ('scheduled','sending') ORDER BY updatedAt DESC,id DESC LIMIT 1)) ORDER BY date(deadline, printf('-%d days',days)),time,id").all(id,id)});
      if(path==="cancel"){run("DELETE FROM reminders WHERE id=? AND user=? AND state='scheduled'",b.id,id);return reply(200,{});}
      if(path==="retime"){
        const row=one("SELECT * FROM reminders WHERE id=? AND user=? AND state='scheduled'",b.id,id);
        if(!row)fail("This reminder is no longer pending.");
        validateTiming(b);
        const siblings=db.prepare("SELECT days,time,slot FROM reminders WHERE user=? AND item=? AND action=? AND deadline=? AND channel=? AND slot<>? AND state='scheduled'").all(id,row.item,row.action,row.deadline,row.channel,row.slot);
        if(siblings.some(s=>s.slot>row.slot?laterTimingError(s,b):laterTimingError(b,s)))fail("Keep reminders in order. On the same day, choose a later time for each successive reminder.");
        run("UPDATE reminders SET days=?,time=? WHERE id=?",b.days,b.time,row.id);
        return reply(200,{});
      }
      if(path!=="schedule")fail("Unknown request.",404);
      let today;try{today=dateParts(Date.now(),b.zone).day;}catch{fail("Unknown time zone.");}
      if(typeof b.zone!=="string" || !Array.isArray(b.items)||!b.items.length||b.items.length>40)fail("Select the items to remind you about.");
      const times=b.times ?? [{days:1,time:"09:00"}];
      if(!Array.isArray(times)||times.length<1||times.length>5)fail("Choose one to five reminders.");
      times.forEach(validateTiming);
      if(times.some((t,i)=>i>0 && laterTimingError(times[i-1],t)))fail("Each reminder must be later than the previous one.");
      if(b.methods && (!Array.isArray(b.methods)||b.methods.length!==1||b.methods[0]!=="email"))fail("Only email reminders are available.");
      if(!channels.email || !emailOK(b.email))fail("Check email delivery and the destination address.");
      for(const i of b.items){
        if(typeof i.item!=="string"||!i.item.trim()||i.item.length>300||!["return","exchange"].includes(i.action)||!/^\d{4}-\d{2}-\d{2}$/.test(i.deadline)||!Number.isFinite(Date.parse(i.deadline))||new Date(i.deadline).toISOString().slice(0,10)!==i.deadline||i.deadline<today)fail("Choose a current or upcoming deadline.");
      }
      db.exec("BEGIN IMMEDIATE");
      try{
        for(const i of b.items){
          const key=[id,i.item,i.action,i.deadline,"email"];
          // Retain delivery history by ID while freeing its schedule position for this new batch.
          run("UPDATE reminders SET slot=-id WHERE user=? AND item=? AND action=? AND deadline=? AND channel=? AND slot>0 AND state NOT IN ('scheduled','sending')",...key);
          if(one("SELECT id FROM reminders WHERE user=? AND item=? AND action=? AND deadline=? AND channel=? AND state='sending'",...key))fail("An email for this item is being sent. Please try again in a moment.",409);
          run("DELETE FROM reminders WHERE user=? AND item=? AND action=? AND deadline=? AND channel=? AND slot>? AND state='scheduled'",...key,times.length);
          times.forEach(({days,time},index)=>{
            const slot=times.length-index;
            run(`INSERT INTO reminders(user,item,action,deadline,channel,zone,destination,slot,days,time) VALUES(?,?,?,?,?,?,?,?,?,?)
              ON CONFLICT(user,item,action,deadline,channel,slot) DO UPDATE SET destination=excluded.destination,zone=excluded.zone,days=excluded.days,time=excluded.time WHERE state='scheduled'`,
              ...key,b.zone,b.email,slot,days,time);
          });
        }
        db.exec("COMMIT");}catch(e){db.exec("ROLLBACK");throw e;}
      return reply(200,{});
    }catch(e){reply(e.status||500,{error:e.status?e.message:"The request could not be completed."});}
  }
  return {handle,tick};
}
