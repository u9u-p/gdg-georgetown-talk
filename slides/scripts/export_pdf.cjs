const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');
(async () => {
 const root = path.resolve(__dirname, '..');
 const browser = await chromium.launch({
  headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 });
 try {
 const page = await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(pathToFileURL(path.join(root,'index.html')).href,{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 // The distributed PDF must link to the hosted trace rather than the exporter's file URL.
 await page.locator('a[href="assets/illustrations/order-run-trace.png"]').evaluate(link =>
  link.setAttribute('href','https://raw.githubusercontent.com/u9u-p/gdg-georgetown-talk/main/slides/assets/illustrations/order-run-trace.png'));

 // Settle all progressive builds and the original chat animations.
 await page.evaluate(async()=>{
  clearChatTimers();
  document.querySelectorAll("#hands-up .reveal-row").forEach(row => { row.hidden = false; });
  document.querySelectorAll('.motion-finish').forEach(b=>b.click());
  document.querySelectorAll('.msg.reveal,.msg.reveal-late').forEach(e=>{e.classList.add('show','vis');e.style.display='flex';});
  document.querySelectorAll('.msg.typing').forEach(e=>e.style.display='none');
  for(const video of document.querySelectorAll('video')){
   try {
    video.muted=true;video.preload='auto';video.load();
    await Promise.race([new Promise(resolve=>video.addEventListener('loadeddata',resolve,{once:true})),new Promise(resolve=>setTimeout(resolve,3000))]);
    if(video.readyState>=2){
     video.currentTime=Math.min(1,video.duration||1);
     await Promise.race([new Promise(resolve=>video.addEventListener('seeked',resolve,{once:true})),new Promise(resolve=>setTimeout(resolve,1500))]);
     const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);
     const image=document.createElement('img');image.src=canvas.toDataURL('image/jpeg',.92);image.style.cssText=video.style.cssText;image.className=video.className;image.alt='Video still: play the HTML deck to watch the clip';video.replaceWith(image);
    }
   }catch{}
  }
 });
 await page.addStyleTag({content:`
 @media print {
 *{animation:none!important;transition:none!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
 html,body{margin:0!important;padding:0!important;width:1280px!important;height:auto!important;overflow:visible!important;background:#161719!important}
 body:after{display:none!important}.deck{width:1280px!important;height:auto!important}
 .slide{box-sizing:border-box!important;width:1280px!important;height:720px!important;min-height:720px!important;max-height:720px!important;position:relative!important;inset:auto!important;display:flex!important;overflow:hidden!important;break-after:page!important;break-inside:avoid!important}
 .slide:last-child{break-after:auto!important}.footer,.hint,.motion-controls,.speaker-notes{display:none!important}
 .msg.reveal,.msg.reveal-late{display:flex!important;opacity:1!important;transform:none!important}.msg.typing{display:none!important}
 .motion-scene [data-step]{opacity:1!important;transform:none!important}.arch-lines{opacity:1!important}
 .chatwin{height:auto!important;min-height:0!important;max-height:550px!important}.chat-body{overflow:visible!important}
 @page{size:1280px 720px;margin:0}
 }`});
 // Apply the same compact layouts used by the validated 720p screen deck.
 const sources=[fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'assets/evidence-motion.css'),'utf8')];
 const compact=[];
 for(const source of sources){
  const pattern=/@media\s*\(max-height:\s*(?:720|760)px\)\s*\{/g;
  for(const match of source.matchAll(pattern)){
   const start=match.index+match[0].length;let depth=1,end=start;
   for(;end<source.length&&depth;end++){if(source[end]==='{')depth++;if(source[end]==='}')depth--;}
   compact.push(source.slice(start,end-1));
  }
 }
 await page.addStyleTag({content:'@media print {'+compact.join('\n')+' .motion-scene [data-step]{filter:none!important} .quest-tracker,.quest-number,.quest-item>i{box-shadow:none!important} }'});
 await page.emulateMedia({media:'print'});
 const audit=await page.evaluate(()=>({slides:document.querySelectorAll('.slide').length,imagesMissing:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}));
 const output=path.join(root,'exports','Now-You-See-Me.pdf');
 if (!audit.slides || audit.imagesMissing.length) throw new Error('PDF asset audit failed: '+JSON.stringify(audit));
 fs.mkdirSync(path.dirname(output),{recursive:true});
 await page.pdf({path:output,printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false,tagged:true});
 console.log(JSON.stringify({output,...audit}));
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
