// builds public/ from the source pages, mirroring zaka's layout:
//   index.html  - the decoy entry (notes site + cookie banner) that sends real browsers to s.html
//   s.html      - the paroxysm launcher (noindex), reached automatically from the decoy
//   ping.json   - the hold switch: {"h":1} keeps every visitor on the decoy
//   single.svg  - about:blank cloaker: writes the launcher into an about:blank tab and sends the
//                 original tab to google classroom, so the proxy has no url of its own
// the inline script in each page is obfuscated; the decoy markup stays readable.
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
const cdata = s => s.replace(/]]>/g, "]]]]><![CDATA[>");

function buildPage(name) {
    const src = fs.readFileSync("../" + name, "utf8");
    const m = src.match(/<script>([\s\S]*?)<\/script>/);
    if (!m) throw new Error("no inline script in ../" + name);
    const out = obf(m[1]);
    if (out.includes("</script")) throw new Error(name + ": obfuscated code has a script close tag");
    const html = src.replace(m[0], "<script>" + out + "</script>");
    fs.writeFileSync("public/" + name, html);
    return html;
}

fs.mkdirSync("public", { recursive: true });
const sHtml = buildPage("s.html");
buildPage("index.html");
fs.copyFileSync("../ping.json", "public/ping.json");

// decoy.html: the notes site with no redirect, served by the ip gate to datacenter/bot ips so they
// never reach the launcher. same markup as index.html, just the consent handler instead of the gate.
const consentOnly = obf(
    "(function(){var g=function(){try{localStorage.setItem('cookie-consent','1')}catch(e){}" +
    "document.documentElement.setAttribute('data-cc','done')};" +
    "try{if(localStorage.getItem('cookie-consent')!=='1')document.documentElement.setAttribute('data-cc','show')}" +
    "catch(e){document.documentElement.setAttribute('data-cc','show')}" +
    "var a=document.getElementById('cc-accept'),c=document.getElementById('cc-custom');" +
    "a&&a.addEventListener('click',g);c&&c.addEventListener('click',g)})();"
);
const idxSrc = fs.readFileSync("../index.html", "utf8");
const im = idxSrc.match(/<script>([\s\S]*?)<\/script>/);
fs.writeFileSync("public/decoy.html", idxSrc.replace(im[0], "<script>" + consentOnly + "</script>"));

// single.svg carries the launcher and moves it into an about:blank tab
const opener = obf(
    "(function(){var html=document.getElementById('payload').textContent;" +
    "function launch(){var w=null;try{w=window.open('about:blank','_blank');}catch(e){}" +
    "if(w&&w.document){try{w.document.open();w.document.write(html);w.document.close();}catch(e){}" +
    "try{location.replace('https://classroom.google.com/');}catch(e){try{location.href='https://classroom.google.com/';}catch(_){}}return true;}return false;}" +
    "if(!launch()){var r=function(){if(launch()){document.removeEventListener('pointerdown',r,true);document.removeEventListener('click',r,true);}};" +
    "document.addEventListener('pointerdown',r,true);document.addEventListener('click',r,true);}})();"
);
if (opener.includes("]]>")) throw new Error("opener has a cdata close");
const svg =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMinYMin meet">\n' +
    '<script type="text/plain" id="payload"><![CDATA[' + cdata(sHtml) + ']]></script>\n' +
    '<script><![CDATA[\n' + opener + '\n]]></script>\n' +
    '</svg>\n';
fs.writeFileSync("public/single.svg", svg);

console.log("built public/: index.html, s.html, ping.json, single.svg");
