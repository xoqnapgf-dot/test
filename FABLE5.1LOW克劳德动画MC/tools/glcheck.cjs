// Optional QA tooling: npm i -D puppeteer  (see tools/README.md)
let puppeteer;
try { puppeteer = require('puppeteer'); } catch {
  console.error('[glcheck] puppeteer is not installed. Optional QA tooling — install with: npm i -D puppeteer');
  process.exit(1);
}
(async()=>{const b=await puppeteer.launch({headless:true,args:['--no-sandbox','--disable-gpu-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage();await p.setContent('<canvas id=c></canvas><script>const gl=document.getElementById("c").getContext("webgl2");document.title=gl?gl.getParameter(gl.RENDERER):"nogl"</script>');console.log(await p.title());await b.close();})().catch(e=>{console.error(e.message.slice(0,500));process.exit(1)});
