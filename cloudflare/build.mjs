// builds public/ from ../index.html:
//   index.html  - the decoy launcher with its inline script obfuscated
//   single.svg  - zaka-style about:blank cloaker: writes the decoy into an about:blank tab and
//                 sends the original tab to google classroom, so the proxy has no url of its own
import fs from "fs";
import JavaScriptObfuscator from "javascript-obfuscator";

const OBF = {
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
};
const obf = code => JavaScriptObfuscator.obfuscate(code, OBF).getObfuscatedCode();
// a string can sit inside <![CDATA[ ... ]]> only if it has no "]]>"; split any across two sections
const cdata = s => s.replace(/]]>/g, "]]]]><![CDATA[>");

const src = fs.readFileSync("../index.html", "utf8");
const m = src.match(/<script>([\s\S]*?)<\/script>/);
if (!m) throw new Error("no inline script found in ../index.html");

const out = obf(m[1]);
if (out.includes("</script")) throw new Error("obfuscated code contains a script close tag");
const html = src.replace(m[0], "<script>" + out + "</script>");

fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/index.html", html);
// the hold switch: {"h":1} keeps every visitor on the decoy without a rebuild of index.html
fs.copyFileSync("../ping.json", "public/ping.json");

const opener = obf(
    "(function(){var html=document.getElementById('payload').textContent;" +
    "function launch(){var w=null;try{w=window.open('about:blank','_blank');}catch(e){}" +
    "if(w&&w.document){try{w.document.open();w.document.write(html);w.document.close();}catch(e){}" +
    "try{location.replace('https://classroom.google.com/');}catch(e){try{location.href='https://classroom.google.com/';}catch(_){}}return true;}return false;}" +
    "if(!launch()){var r=function(){if(launch()){document.removeEventListener('pointerdown',r,true);document.removeEventListener('click',r,true);}};" +
    "document.addEventListener('pointerdown',r,true);document.addEventListener('click',r,true);}})();"
);
const svg =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMinYMin meet">\n' +
    '<script type="text/plain" id="payload"><![CDATA[' + cdata(html) + ']]></script>\n' +
    '<script><![CDATA[\n' + cdata(opener) + '\n]]></script>\n' +
    '</svg>\n';
fs.writeFileSync("public/single.svg", svg);

console.log("built public/index.html (" + html.length + "b) and public/single.svg (" + svg.length + "b)");
