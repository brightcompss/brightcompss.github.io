(()=>{'use strict';
const details=window.BRICOSS_FILM_FACTS||{};
const requested=new URLSearchParams(location.search).get('film')||'stolen-ties';
const facts=details[requested]||{};
const el=id=>document.getElementById(id);
const put=(id,value)=>{if(el(id))el(id).textContent=value||'To be confirmed'};
put('film-director',facts.director);put('film-writers',(facts.writers||[]).join(', '));
if(facts.short&&el('film-description'))put('film-description',facts.short);
if(facts.synopsis&&el('film-synopsis'))put('film-synopsis',facts.synopsis);
const cast=el('film-cast');
if(cast){
  cast.replaceChildren();
  if(!facts.cast?.length){
    const msg=document.createElement('p');msg.textContent='Cast information will be added when confirmed.';cast.append(msg);
  }else for(const [name,role] of facts.cast){
    const item=document.createElement('div');item.className='film-cast-person';
    const avatar=document.createElement('span');avatar.className='film-avatar';avatar.textContent=name.split(' ').slice(0,2).map(s=>s[0]).join('').toUpperCase();
    const t=document.createElement('div');const n=document.createElement('strong');n.textContent=name;const r=document.createElement('small');r.textContent=role||'Cast';t.append(n,r);item.append(avatar,t);cast.append(item)
  }
}
const crew=el('film-crew');
if(crew){
  crew.replaceChildren();
  for(const [label,value] of [['Director',facts.director],['Writers',(facts.writers||[]).join(', ')]]){
    if(!value)continue;
    const row=document.createElement('div');const strong=document.createElement('strong');strong.textContent=label+': ';const span=document.createElement('span');span.textContent=value;row.append(strong,span);crew.append(row)
  }
}
const photoSection=el('film-photos');
const gal=el('film-photo-gallery');
if(gal){
  gal.replaceChildren();
  if(facts.photos?.length){
    for(const photo of facts.photos){const img=document.createElement('img');img.src=photo;img.alt='Photo from film';img.loading='lazy';gal.append(img)}
    if(photoSection) photoSection.hidden=false;
  }else if(photoSection){
    photoSection.hidden=true;
  }
}
const dts=[...document.querySelectorAll('.film-details-list dt')];
const seen=new Set();
for(const dt of dts){const text=dt.textContent.trim(); if(seen.has(text)){const dd=dt.nextElementSibling; dt.remove(); if(dd && dd.tagName==='DD') dd.remove();} else seen.add(text)}
})();
