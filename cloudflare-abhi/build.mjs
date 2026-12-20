// copies the launcher into public/ and obfuscates its inline script, leaving the decoy markup readable
import fs from "fs";
import JavaScriptObfuscator from "javascript-obfuscator";

const src = fs.readFileSync("../index.html", "utf8");
const m = src.match(/<script>([\s\S]*?)<\/script>/);
if (!m) throw new Error("no inline script found in ../index.html");

const out = JavaScriptObfuscator.obfuscate(m[1], {
    compact: true,
    identifierNamesGenerator: "hexadecimal",
    stringArray: true,
    stringArrayEncoding: ["base64"],
    stringArrayThreshold: 1,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    splitStrings: true,
    splitStringsChunkLength: 6,
    numbersToExpressions: true,
    simplify: true,
    transformObjectKeys: true,
    selfDefending: false
}).getObfuscatedCode();

if (out.includes("</script")) throw new Error("obfuscated code contains a script close tag");

const html = src.replace(m[0], "<script>" + out + "</script>");
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/index.html", html);
console.log("built public/index.html, script " + m[1].length + " -> " + out.length + " bytes");
