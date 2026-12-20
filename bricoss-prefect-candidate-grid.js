(()=>{'use strict';
const panel=document.getElementById('bx-panel-candidates');if(!panel)return;
const area=panel.querySelector('.bx-poster-area');if(!area)return;
async function load(){
 let data;try{const r=await fetch('/api/prefect-posters',{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('Could not load candidates');data=await r.json()}catch(e){console.error(e);return}
 const grid=document.createElement('div');grid.className='bx-candidate-grid';grid.id='bricoss-prefect-candidate-grid';
 const candidates=(Array.isArray(data.posters)?data.posters:[]).filter(x=>x&&x.visible&&x.image);
 for(const candidate of candidates){
  const card=document.createElement('article');card.className='bx-candidate-card';
  const image=document.createElement('img');image.className='bx-candidate-photo';image.src=candidate.image;image.alt='Campaign poster for '+(candidate.title||'candidate');image.loading='lazy';
  const copy=document.createElement('div');copy.className='bx-candidate-copy';
  const name=document.createElement('h4');name.className='bx-candidate-name';name.textContent=candidate.title||'Candidate';
  const position=document.createElement('p');position.className='bx-candidate-position';position.textContent=candidate.position||'Prefectorial candidate';
  const description=document.createElement('p');description.className='bx-candidate-description';description.textContent=candidate.description||'';
  const vote=document.createElement('a');vote.className='bx-candidate-vote';vote.href='voting-booth.html';vote.textContent='Vote Candidate →';vote.setAttribute('aria-label','Vote for '+(candidate.title||'candidate')+' in the Prefects Voting Booth');
  copy.append(name,position,description,vote);card.append(image,copy);grid.append(card);
 }
 if(!candidates.length){const message=document.createElement('p');message.textContent='No candidate posters have been published yet.';grid.append(message)}
 area.replaceChildren(grid);const dots=panel.querySelector('.bx-dots');if(dots)dots.hidden=true;
}
// Wait until any original gallery initialization is complete, then replace the gallery safely.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});else load();
})();
