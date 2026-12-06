const fs = require("fs");
const items = fs.readFileSync(process.env.TOFIX, "utf8").trim().split("\n").map((l) => l.split(" "));
const byFile = {};
for (const [file, line] of items) (byFile[file] ||= []).push(Number(line));
const report = [];
for (const [file, lines] of Object.entries(byFile)) {
  const path = `tests/browser/${file}`;
  const src = fs.readFileSync(path, "utf8").split("\n");
  let needImport = false;
  for (const line of lines.sort((a, b) => b - a)) {
    const start = line - 1;
    if (!/\btest(\.\w+)?\(/.test(src[start])) { report.push(`${file}:${line} NOT A TEST LINE: ${src[start].trim().slice(0, 60)}`); continue; }
    // the body: until the next line that starts a test at the same indent
    const indent = src[start].match(/^\s*/)[0];
    let end = src.length;
    for (let i = start + 1; i < src.length; i++) if (new RegExp(`^${indent}(test|for|\\}\\);?$)`).test(src[i]) && i > start + 1 && /^\s*\}\);?\s*$/.test(src[i]) && src[i].startsWith(indent + "}")) { end = i; break; }
    const body = src.slice(start, end).join("\n");
    if (/fakeAccount\(/.test(body)) { report.push(`${file}:${line} already has fakeAccount`); continue; }
    let at = -1;
    for (let i = start + 1; i < Math.min(end, start + 60); i++) {
      if (/(grantSiteAccess\(page\)|openBuilder\(|page\.goto\(|autoAnswerSituation\()/.test(src[i])) { at = i; break; }
    }
    if (at < 0) { report.push(`${file}:${line} no anchor`); continue; }
    const ind = src[at].match(/^\s*/)[0];
    src.splice(at, 0, `${ind}await fakeAccount(page);`);
    needImport = true;
    report.push(`${file}:${line} patched before line ${at + 1}`);
  }
  if (needImport && !src.some((l) => /import \{[^}]*fakeAccount[^}]*\} from/.test(l))) {
    let last = 0;
    src.forEach((l, i) => { if (/^import /.test(l) || /^\} from /.test(l)) last = i; });
    src.splice(last + 1, 0, 'import { fakeAccount } from "./harness/syntheticIntakeAccount";');
  }
  fs.writeFileSync(path, src.join("\n"));
}
console.log(report.join("\n"));
