(()=>{'use strict';
const track=document.getElementById('px-poster-track');if(!track)return;
async function load(){
 try{
  const response=await fetch('/api/prefect-posters',{credentials:'same-origin',cache:'no-store'});
  if(!response.ok)throw Error('Could not load campaign posters');
  const data=await response.json();
  if(!Array.isArray(data.posters))throw Error('Invalid campaign posters');
  track.replaceChildren();
  for(const poster of data.posters){
    if(!poster||!poster.visible||!poster.image)continue;
    const a=document.createElement('a');a.href=poster.image;a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label','View '+poster.title+' campaign poster');
    const img=document.createElement('img');img.src=poster.image;img.loading='lazy';img.alt=(poster.title||'Candidate')+' campaign poster';
    a.append(img);track.append(a);
  }
  if(!track.children.length){const msg=document.createElement('p');msg.textContent='No approved campaign posters have been published yet.';msg.style.cssText='padding:24px;color:#405a79';track.append(msg)}
  // Existing slider script may have been initialised before the API response.
  // Supply a separate post-refresh carousel handler, without touching the school header.
  const wrap=track.closest('.px-carousel-wrap');const prev=wrap?.querySelector('.px-prev');const next=wrap?.querySelector('.px-next');
  const dots=wrap?.querySelector('.px-dots');
  const slides=[...track.querySelectorAll('a')];
  const columns=()=>window.matchMedia('(max-width:700px)').matches?2:4;
  const pageCount=()=>Math.max(1,Math.ceil(slides.length/columns()));let page=0;
  function go(p){page=Math.max(0,Math.min(p,pageCount()-1));const element=slides[page*columns()];if(element)track.scrollTo({left:element.offsetLeft-track.offsetLeft,behavior:'smooth'});draw()}
  function draw(){if(!dots)return;dots.replaceChildren();for(let i=0;i<pageCount();i++){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','View poster group '+(i+1));b.setAttribute('aria-current',String(i===page));b.addEventListener('click',()=>go(i));dots.append(b)}}
  // Capture-phase handlers supersede old handlers that hold a stale static slide list.
  for(const [control,delta] of [[prev,-1],[next,1]])control?.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();go(page+delta)},true);
  window.addEventListener('resize',()=>go(Math.min(page,pageCount()-1)));draw();
 }catch(err){console.warn('Using existing campaign posters because the gallery API was unavailable:',err)}
}
load();
})();
