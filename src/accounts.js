import { photoEditor } from "./avatar-photo.js";
import { drawPortrait } from "./portrait-art.js";
import { traits, wardrobe, keyboardEmoji, photoIcon, defaultPortrait, portraitIcon, portraitTraits } from "./avatar.js";
import { displayPhone, normalizePhone } from "./profile-phone.js";
import {laterTimingError} from "./reminder-timing.js";
const panel=document.querySelector("#account-panel");
const launcher=document.querySelector("#open-profile");
let user=null, channels={}, resume=null;
const icons=["🌷","🐱","🐼","🌙","🍑","🦋"];
const colors=["#c5e2e6","#e6e6fa","#ffd9e6","#fff2d8"];
function node(tag,text,attrs={}) {
  const n=document.createElement(tag);
  if(text)n.textContent=text;
  Object.assign(n,attrs);
  return n;
}
function button(text,fn) {
  const b=node("button",text,{type:"button",className:"secondary"});
  b.onclick=fn;
  return b;
}
async function api(route,data) {
  const r=await fetch("/api/account/"+route,data===undefined?{cache:"no-store"}:
    {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const body=await r.json();
  if(!r.ok)throw Error(body.error);
  return body;
}
function avatar(icon,color) {
  const face=portraitTraits(icon), frame=node("span","",{className:"avatar-preview"});
  frame.style.background=color;
  frame.setAttribute("aria-hidden","true");
  if(photoIcon(icon)){frame.append(node("img","",{src:icon,alt:""}));return frame;}
  if(!face){frame.textContent=icon;return frame;}
  frame.append(drawPortrait(face));
  return frame;
}
function identity(body) {
  user=body.user;channels=body.channels;
  launcher.textContent=user?"":"Sign in / Create profile";
  if(user) launcher.append(avatar(user.icon,user.color),document.createTextNode(" My profile"));
}
function screen(title) {
  const heading=node("h2",title,{id:"account-heading"});
  const form=node("form");
  const status=node("p");status.setAttribute("role","status");
  const close=button("×",()=>panel.close());
  close.className="dialog-close";close.setAttribute("aria-label","Close dialog");
  panel.replaceChildren(heading,close,form,status);
  if(!panel.open)panel.showModal();
  const submit=(label,fn)=>{
    const save=node("button",label,{type:"submit"});
    form.append(save);
    form.onsubmit=async e=>{
      e.preventDefault();save.disabled=true;status.textContent="";
      try{await fn();}catch(err){status.textContent=err.message||"Please try again.";}
      finally{save.disabled=false;}
    };
  };
  return {form,status,submit};
}
function field(form,label,type,value="",attrs={}) {
  const l=node("label",label),input=node("input","",{type,value,required:true,...attrs});
  l.append(input);form.append(l);return input;
}
function choice(form,label,value,disabled=false) {
  const l=node("label","",{className:"reminder-choice"}),input=node("input","",{type:"checkbox",value,disabled});
  l.append(input,document.createTextNode(label));form.append(l);return input;
}
function profile(mode=user?"profile":"login") {
  const login=mode==="login", editing=mode==="profile";
  const {form,status,submit}=screen(editing?"My profile":login?"Sign in":"Create your profile");
  const email=field(form,"Email","email",user?.email,{autocomplete:"email"});
  const password=editing?null:field(form,"Password (8–128 characters)","password","",{minLength:8,maxLength:128,autocomplete:login?"current-password":"new-password"});
  let phone,icon=user?.icon||defaultPortrait,color=user?.color||colors[0];
  if(!login){
    phone=field(form,"Phone (optional, e.g. +1 615-555-0123)","tel",displayPhone(user?.phone),{autocomplete:"tel",required:false});
    phone.oninput=()=>phone.setCustomValidity(normalizePhone(phone.value) === undefined ? "Include the country code, for example +1 615-555-0123." : "");
    phone.onblur=()=>{if(normalizePhone(phone.value) !== undefined) phone.value=displayPhone(phone.value);};
    const preview=node("div"),controls=node("div");
    form.append(node("h3","Design your avatar"),preview,controls);
    const portrait=portraitTraits(icon)||portraitTraits(defaultPortrait);
    let symbol=keyboardEmoji(icon)?icon:icons[0], photo=photoIcon(icon)?icon:"";
    let modePhoto=!!photo;
    const crop=photoEditor(value=>{photo=value;if(modePhoto){icon=value;refresh();}});
    function refresh(){preview.replaceChildren(avatar(icon,color));}
    const symbolNames=Object.fromEntries(icons.map((v,i)=>[v,["Tulip","Cat","Panda","Moon","Peach","Butterfly"][i]]));
    const backgrounds=Object.fromEntries(colors.map((v,i)=>[v,["Aqua","Lavender","Pink","Cream"][i]]));
    let step="base";
    function draw(moveFocus=false){
      controls.replaceChildren();
      const isPortrait=!!portraitTraits(icon);
      const steps=[
        ["base","Starting portrait",{female:"Female",male:"Male",emoji:"Emoji",photo:"Upload photo"},modePhoto?"photo":isPortrait?portrait.base:"emoji"],
        ...(isPortrait?[
          ["hair","Hairstyle",traits.hair,portrait.hair],
          ["shade","Hair color",traits.shade,portrait.shade],
          ["skin","Skin tone",traits.skin,portrait.skin],
          ["mood","Expression",traits.mood,portrait.mood],
          ["accessory","Accessory",wardrobe(portrait,"accessory"),portrait.accessory],
          ["outfit","Clothing",wardrobe(portrait,"outfit"),portrait.outfit]
        ]:modePhoto?[["photo","Photo",{},photo?"Selected":"Choose photo"]]:[["symbol","Emoji",{...symbolNames,[symbol]:symbol},symbol]]),
        ["background","Background",backgrounds,color]
      ];
      const name=(key,value)=>value?.startsWith("#")?key[0].toUpperCase()+key.slice(1):value;
      for(const [index,[key,title,options,value]] of steps.entries()){
        const heading=button(title+" · "+(key==="photo"?value:name(value,options[value])),()=>{
          step=step===key?null:key;draw();controls.querySelector("#avatar-step-"+key).focus();
        });
        heading.id="avatar-step-"+key;
        heading.dataset.avatarCategory=key;
        heading.setAttribute("aria-expanded",String(step===key));
        controls.append(heading);
        if(key!==step)continue;
        const group=node("div","",{className:"avatar-options"});
        group.dataset.avatarCategory=key;
        group.setAttribute("role","group");group.setAttribute("aria-label",title);
        if(key==="photo")group.append(crop);
        if(key==="symbol"){
          const input=field(group,"Type or paste one emoji","text",symbol,{maxLength:96});
          input.oninput=()=>{
            const value=input.value.trim();
            input.setCustomValidity(keyboardEmoji(value)?"":"Choose one emoji from your keyboard.");
            symbol=icon=keyboardEmoji(value)?value:"";refresh();
          };
        }
        for(const [choice,label] of Object.entries(options)){
          const option=button(name(choice,label),()=>{
            if(key==="base"){
              modePhoto=choice==="photo";
              if(choice==="male"||choice==="female"){
                if(choice!==portrait.base){
                  portrait.accessory="none";portrait.outfit=choice==="male"?"polo":"blouse";
                }
                portrait.base=choice;
              }
            }
            else if(key==="symbol")symbol=choice;
            else if(key==="background")color=choice;
            else if(Object.hasOwn(traits,key))portrait[key]=choice;
            const usePortrait=key==="base"?["male","female"].includes(choice):isPortrait;
            icon=modePhoto?photo:usePortrait?portraitIcon(portrait):symbol;
            step=key==="base"?(modePhoto?"photo":usePortrait?"hair":"symbol"):steps[index+1]?.[0];
            draw(true);
          });
          option.setAttribute("aria-pressed",String(choice===value));
          if(key==="base" && choice!=="photo")option.prepend(choice==="emoji"?avatar(symbol,color):avatar("face:ivory:fringe:chestnut:smile:none:"+choice,color));
          if(["hair","mood","accessory","outfit"].includes(key)) option.prepend(avatar(portraitIcon({...portrait,[key]:choice}),color));
          group.append(option);
        }
        controls.append(group);
      }
      refresh();
      if(moveFocus)controls.querySelector("#avatar-step-"+(step||"background")).focus();
    }
    draw();
  }
  submit(editing?"Save changes":login?"Sign in":"Create profile",async()=>{
    if(!login && !icon)throw Error("Choose a profile photo or enter one emoji before saving.");
    identity(await api(mode,{email:email.value,phone:phone?.value,password:password?.value,icon,color}));
    if(resume){const next=resume;resume=null;next();}else if(editing){status.textContent="Profile saved.";}else profile();
  });
  if(!editing)form.append(button(login?"Create a profile":"Use an existing account",()=>profile(login?"register":"login")));
  else form.append(button("My reminders",showList),button("Sign out",()=>{
    const {form,status}=screen("Sign out of Return Window?");
    form.append(node("p","Your scheduled reminders will continue."),button("Stay signed in",()=>profile()),button("Yes, sign out",async()=>{
    try{await api("logout",{});identity({user:null,channels});panel.close();}catch(e){status.textContent=e.message;}
    }));
  }));
}
async function showList() {
  const {form,status}=screen("🔔 My reminders");
  try{
    const {rows}=await api("list",{});

    const upcoming=node("section"),latest=node("section");
    const pending=rows.filter(r=>["scheduled","sending"].includes(r.state));
    upcoming.append(node("h3","Upcoming emails ("+pending.length+")"));
    latest.append(node("h3","Latest email update"));
    const cards=new Map();
    for(const r of rows){
      const isPending=["scheduled","sending"].includes(r.state);
      const section=isPending?upcoming:latest;
      const when=new Date(Date.parse(r.deadline)-r.days*86400000);
      const key=JSON.stringify([isPending,when.toISOString(),r.time,r.zone]);
      let items=cards.get(key);
      if(!items){
        const card=node("section","",{className:"reminder-card"});
        const day=when.toLocaleDateString("en-US",{timeZone:"UTC",month:"short",day:"numeric",year:"numeric"});
        card.append(node("h3","💌 "+day+" at "+r.time),node("small",r.zone));
        items={card,entries:new Map()};cards.set(key,items);section.append(card);
      }
      let entry=items.entries.get(r.item);
      if(!entry){
        const line=node("div","",{className:"delivery-row"});
        const summary=node("p"),controls=node("details");
        controls.append(node("summary","Reminder details"));
        line.append(node("strong",r.item),summary,controls);
        entry={summary,controls,deadlines:new Map()};
        items.entries.set(r.item,entry);
        items.card.append(line);
      }
      const labels=entry.deadlines.get(r.deadline)||new Set();
      labels.add(r.action);entry.deadlines.set(r.deadline,labels);
      entry.summary.textContent=[...entry.deadlines].map(([date,actions])=>
        (actions.size===2?"Return and exchange":actions.has("return")?"Return":"Exchange")+" by "+date).join(" · ");
      const p=node("div");
      p.append(node("strong",r.action+" · "+r.deadline),node("span",r.state,{className:"delivery-state"}));
      if(r.state==="failed"){
        p.append(node("p",r.errorCode?"Provider response: "+r.errorCode:"The provider declined this reminder. The earlier app version did not save the reason."));

      }
      if(r.state==="scheduled")p.append(button("Edit timing",()=>{
        const {form,submit}=screen("Edit reminder timing");
        form.append(node("p",r.item+" · "+r.action+" · "+r.zone));
        const read=timingFields(form,r.days,r.time);
        submit("Save timing",async()=>{
          const value=read();
          for(const other of rows.filter(o=>o.id!==r.id && o.item===r.item && o.action===r.action && o.deadline===r.deadline && o.state==="scheduled")){
            const field=other.slot>r.slot?laterTimingError(other,value):laterTimingError(value,other);
            if(field)read.invalid(field,other.slot>r.slot?"Choose a time after the earlier reminder.":"Choose a time before the later reminder.");
          }
          await api("retime",{id:r.id,...read()});await showList();});
      }));
      if(r.state==="scheduled")p.append(button("Cancel reminder",async()=>{try{await api("cancel",{id:r.id});showList();}catch(e){status.textContent=e.message;}}));
      entry.controls.append(p);
    }
    if(upcoming.children.length===1)upcoming.append(node("p","No emails are waiting to be sent."));
    if(latest.children.length===1)latest.append(node("p","No delivery updates yet."));
    form.append(upcoming,latest);
  }catch(e){status.textContent=e.message;}
  form.append(button("Back to profile",()=>profile()));
}
function timingFields(form,days,time) {
  const lead=field(form,"Days before deadline","number",String(days),{min:"0",max:"365",step:"1"});
  const clock=field(form,"Local time","time",time);
  const error=node("span","",{className:"timing-error"});
  form.append(error);
  const clear=()=>{error.textContent="";for(const input of [lead,clock])input.removeAttribute("aria-invalid");};
  lead.oninput=clock.oninput=clear;
  const read=()=>({days:lead.valueAsNumber,time:clock.value});
  read.invalid=(key,message)=>{
    clear();const input=key==="days"?lead:clock;
    input.setAttribute("aria-invalid","true");error.textContent=message;input.focus();
    throw Error(message);
  };
  return read;
}
function configure(results) {
  const {form,submit}=screen("Choose deadline reminders");
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  const picks=[];
  const cards=new Map();
  for(const box of results.querySelectorAll("[data-reminder-item]")){
    const {reminderItem:item,action,deadline}=box.dataset;
    if(deadline<today.toISOString().slice(0,10))continue;
    if(!cards.has(item)){
      const group=node("fieldset","",{className:"reminder-card"});group.append(node("legend",item));cards.set(item,group);form.append(group);
    }
    picks.push({item,action,deadline,input:choice(cards.get(item),action+" by "+deadline,action)});
  }
  if(!picks.length){form.append(node("p","No upcoming eligible deadlines in these results."));return;}
  const frequency=node("select");
  for(let n=1;n<=5;n++)frequency.add(new Option(n+" reminder"+(n===1?"":"s"),String(n)));
  const label=node("label","Reminder frequency");label.append(frequency);form.append(label);
  const timing=node("div");form.append(timing);
  let times=[];
  function renderTiming(){
    timing.replaceChildren(node("p","Times use "+zone+". A missed early reminder is skipped after its scheduled day. The last reminder can catch up through the deadline."));
    times=[30,14,10,7,1].slice(-Number(frequency.value)).map((days,index)=>{
      const group=node("fieldset");group.append(node("legend","Reminder "+(index+1)));timing.append(group);
      return timingFields(group,days,"09:00");
    });
  }
  frequency.onchange=renderTiming;renderTiming();
  form.append(node("h3","💌 Email reminders"));
  if(!channels.email){form.append(node("p","Email delivery is unavailable. You can still add the deadline to your calendar."));return;}
  const destination=field(form,"Send reminders to","email",user.email);
  const preview=node("p");preview.setAttribute("aria-live","polite");
  function summarize(){
    const count=picks.filter(p=>p.input.checked).length;
    preview.textContent=count ? "Each selected deadline ("+count+") will receive "+frequency.value+" reminder"+(frequency.value==="1"?"":"s")+" by email.":"Choose the deadlines you want to remember.";
  }
  form.addEventListener("change",summarize);summarize();form.append(preview);
  form.append(node("p","Contact changes here apply only to the selected reminders."));
  submit("Schedule selected reminders",async()=>{
    const items=picks.filter(x=>x.input.checked).map(({item,action,deadline})=>({item,action,deadline}));
    if(!items.length)throw Error("Select at least one item deadline.");
    const values=times.map(read=>read());
    for(let i=1;i<values.length;i++){
      const field=laterTimingError(values[i-1],values[i]);
      if(field)times[i].invalid(field,field==="time"?"Choose a later time than reminder "+i+" on this day.":"Choose fewer days before the deadline, or the same day with a later time.");
    }
    await api("schedule",{items,zone,times:values,email:destination.value});
    await showList();
  });
}
export function reminderButton(results){
  return button("Set deadline reminders",()=>{
    if(user)configure(results);
    else{resume=()=>configure(results);profile("login");}
  });
}
panel.addEventListener("close",()=>{resume=null;});
document.querySelector("#rail-reminders").onclick=()=>{
  if(user)showList();else{resume=showList;profile("login");}
};
launcher.onclick=()=>{resume=null;profile();};
if (!document.documentElement.hasAttribute("data-portable")) api("session").then(identity).catch(()=>{});
