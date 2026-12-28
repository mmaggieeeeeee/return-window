import { accountDatabase } from "../server/account-storage.mjs";
import { findProductPhoto } from "../server/product-photo.mjs";
// Local desktop server. Use --port to change the port.
// AI scan settings come from the server environment, or from a git-ignored .env.local next to package.json
// (or --env <file>). See .env.example. Without them, AI scan is off and the rest of the app works as before.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { existsSync } from "node:fs";
import { loadConfig } from "../server/ai-scan/config.mjs";
import { createAiScanHandler } from "../server/ai-scan/handler.mjs";

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const port = Number(opt("--port", 8080));
const host = "127.0.0.1";
const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ics": "text/calendar" };

// #33: AI scan (opt-in, D-29). Keys stay in this process's environment; nothing secret is printed.
const envFile = opt("--env", join(root, ".env.local"));
if (existsSync(envFile)) process.loadEnvFile(envFile);
const aiConfig = loadConfig(process.env);
if (aiConfig.usageFile && !isAbsolute(aiConfig.usageFile)) aiConfig.usageFile = join(root, aiConfig.usageFile);
if (aiConfig.saveRawDir && !isAbsolute(aiConfig.saveRawDir)) aiConfig.saveRawDir = join(root, aiConfig.saveRawDir);
const aiScan = createAiScanHandler(aiConfig);
const {stores} = JSON.parse(await readFile(join(root,"data/stores.json"),"utf8"));

const {accounts} = await import("../server/accounts.mjs");
const accountService = accounts(accountDatabase(root, process.env.RETURN_WINDOW_ACCOUNT_DB || join(homedir(), ".return-window", "profiles.sqlite")));
const dispatchReminders = () => accountService.tick().catch(() => console.error("Reminder worker unavailable"));
setInterval(dispatchReminders, 30000).unref();
dispatchReminders();
const logRequests = args.includes("--log"); // print every request

createServer(async (req, res) => {
  if (logRequests) console.log(`${new Date().toISOString()} ${req.method} ${req.url.split("?")[0]} ${req.headers["content-length"] ?? 0}B`);
  if (!["127.0.0.1:" + port, "localhost:" + port].includes(req.headers.host)) {
    res.writeHead(403).end();
    return;
  }
  let path;
  try { path = decodeURIComponent(new URL(req.url, "http://x").pathname); }
  catch { res.writeHead(400).end("Bad request"); return; } // a malformed %-escape must not stop the server
  if (path.startsWith("/api/account/")) { await accountService.handle(req,res,path.slice(13)); return; }
  if (path === "/api/product-photo") {
    res.setHeader("Cache-Control","no-store"); res.setHeader("Content-Type","application/json");
    if (req.method !== "GET" || req.headers["x-photo-lookup"] !== "1") { res.writeHead(400).end("{}"); return; }
    const params = new URL(req.url,"http://localhost").searchParams;
    const store = stores.find(s => s.id === params.get("store") && s.calculator === "supported");
    const item = Object.fromEntries(["name","sku","visual"].map(k=>[k,(params.get(k)||"").trim().slice(0,120)]));
    if (!store || !(item.name || item.sku)) {res.writeHead(400).end("{}");return;}
    if (!process.env.BRAVE_SEARCH_API_KEY) {res.writeHead(503).end("{}");return;}
    try {res.end(JSON.stringify({photo:await findProductPhoto(store,item,process.env.BRAVE_SEARCH_API_KEY)}));}
    catch {res.writeHead(502).end("{}");}
    return;
  }
  if (path === "/api/ai-scan" || path.startsWith("/api/ai-scan/")) { await aiScan(req, res, path); return; }
  if (!["/", "/index.html", "/app.js", "/styles.css", "/data/stores.json"].includes(path) &&
      !/^\/src\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.js$/.test(path)) {
    res.writeHead(404).end("Not found");
    return;
  }
  const file = normalize(join(root, path === "/" ? "index.html" : path));
  if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, host, () => {
  console.log(`Return Window: http://${host}:${port}/`);
  console.log(aiConfig.enabled
    ? `AI scan: ON, ${aiConfig.provider.label} ${aiConfig.provider.model}; cap ${aiConfig.maxCalls} calls / ${aiConfig.budgetUsd} (worst case ${aiConfig.worstCaseUsd.toFixed(5)} per call)`
    : `AI scan: off (${aiConfig.reason})`);
});
