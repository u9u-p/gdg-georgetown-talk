/* Self-contained replay controller; no network requests or provider calls. */
(()=>{
const scenes=[...document.querySelectorAll('.motion-scene')];
const timers=new Map();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function clear(scene){(timers.get(scene)||[]).forEach(clearTimeout);timers.delete(scene);}
function setStep(scene,step){
 const max=Number(scene.dataset.stages);step=Math.min(max,Math.max(0,step));scene.dataset.step=step;
 scene.querySelectorAll('[data-step]').forEach(el=>{const k=Number(el.dataset.step);el.classList.toggle('step-visible',k<=step);el.classList.toggle('step-current',k===step);});
 scene.querySelectorAll('[data-dot]').forEach(el=>el.classList.toggle('lit',Number(el.dataset.dot)<=step));
 const labels=JSON.parse(scene.dataset.labels);scene.querySelector('.motion-caption').textContent=step?labels[step-1]:'Follow one request';
}
function finish(scene){clear(scene);setStep(scene,Number(scene.dataset.stages));}
function replay(scene){clear(scene);setStep(scene,0);if(reduced.matches){finish(scene);return;}const pending=[];for(let k=1;k<=Number(scene.dataset.stages);k++)pending.push(setTimeout(()=>setStep(scene,k),250+(k-1)*1800));timers.set(scene,pending);}
for(const scene of scenes){
 const slide=scene.closest('.slide');
 scene.querySelector('.motion-replay').addEventListener('click',()=>replay(scene));
 scene.querySelector('.motion-finish').addEventListener('click',()=>finish(scene));
 new MutationObserver(()=>{if(slide.classList.contains('active')){if(scene.dataset.visited)finish(scene);else{scene.dataset.visited='true';replay(scene);}}else clear(scene);}).observe(slide,{attributes:true,attributeFilter:['class']});
 if(slide.classList.contains('active')){scene.dataset.visited='true';replay(scene);}
}
function current(){return document.querySelector('.slide.active .motion-scene');}
// One forward action completes a build; the next advances the deck.
addEventListener('keydown',e=>{const scene=current();if(!scene||e.target.closest('input,textarea')||(e.key===' '&&e.target.closest('button,a')))return;if(e.key.toLowerCase()==='r'){e.preventDefault();e.stopImmediatePropagation();replay(scene);}else if(['ArrowRight',' ','PageDown'].includes(e.key)&&Number(scene.dataset.step||0)<Number(scene.dataset.stages)){e.preventDefault();e.stopImmediatePropagation();finish(scene);}},true);
addEventListener('click',e=>{const scene=current();if(!scene||e.target.closest('button,a,input,video')||e.clientX<innerWidth/2)return;if(Number(scene.dataset.step||0)<Number(scene.dataset.stages)){e.stopImmediatePropagation();finish(scene);}},true);
reduced.addEventListener('change',()=>{if(reduced.matches)scenes.forEach(finish);});
})();
