// Package this project's named ESM imports into an offline HTML file using Node alone.
// The source graph has no cycles or mutable exports. Reject unsupported syntax at build time.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path/posix";
import { Script } from "node:vm";

const read = file => readFileSync(file, "utf8");
const modules = new Map();
const visiting = new Set();
const statements = [];
const imports = /^import\s+(\{[^}]+\}|\* as \w+|\w+)\s+from\s+["']([^"']+)["'](?:\s+with\s+\{[^}]+\})?;/gm;
function bundle(file) {
  if (modules.has(file)) return modules.get(file);
  if (visiting.has(file)) throw new Error("Circular dependency in " + file);
  visiting.add(file);
  const names = [];
  let source = read(file);
  if (file.endsWith(".json")) {
    source = "return " + JSON.stringify(JSON.parse(source)) + ";";
  } else {
    source = source.replace(imports, (_, binding, relative) => {
      const id = bundle(join(dirname(file), relative));
      const target = binding.replace(/^\* as /, "").replace(/\s+as\s+/g, ": ");
      return "const " + target + " = " + id + ";";
    });
    source = source.replace(/^export ((?:async )?function|class|const)\s+(\w+)/gm, (_, kind, name) => {
      names.push(name);
      return kind + " " + name;
    });
    source += "\nreturn {" + names.join(", ") + "};";
  }
  const id = "rwModule" + modules.size;
  statements.push("const " + id + " = (() => {\n" + source + "\n})();");
  modules.set(file, id);
  visiting.delete(file);
  return id;
}
bundle("app.js");
const js = '(() => {\n"use strict";\n' + statements.join("\n") + "\n})();";
new Script(js);
const notice = '<p id="data-notice">This offline edition calculates dates on your device. Keep saves a short item summary in this browser if local storage is available. Calendar files are saved to your device. Opening a policy or product link visits the retailer’s website and a product search includes the item name or SKU.</p>';
const html = read("index.html")
  .replace('<html lang="en">', '<html lang="en" data-portable>')
  .replace(/<p id="data-notice">[\s\S]*?<\/details>/, notice + "</details>")
  .replace('<link rel="stylesheet" href="styles.css">', () => "<style>" + read("styles.css") + "</style>")
  .replace('<script type="module" src="app.js"></script>', () => "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script>");
const license = read("LICENSE");
writeFileSync("Return-Window.html", html.replace("<!doctype html>", "<!doctype html>\n<!--\n" + license + "-->"));

const { stores } = JSON.parse(read("data/stores.json"));
const rows = [...stores].sort((a,b) => a.store.localeCompare(b.store,"en")).map(s =>
  "| [" + s.store + "](<" + s.policyUrl + ">) | " + s.checkedOn + " | [Source](../" + s.rulesModule + ") |"
);
writeFileSync("docs/stores.md", [
  "# " + stores.length + " U.S. stores", "",
  "[Back to Return Window](../README.md) · Select a store to open its U.S. policy. The date is the last recorded link check. Policy exceptions can change between releases.", "",
  "| Store policy | Link checked | Rules |", "| --- | --- | --- |", ...rows, ""
].join("\n"));
