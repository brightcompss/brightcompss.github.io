(()=>{'use strict';
const movie=new URLSearchParams(location.search).get('film')||'stolen-ties';
const cfg=(window.BRICOSS_FILM_MEDIA||{})[movie]||{};
const box=document.getElementById('film-video');if(!box)return;
const panel=box.closest('.film-panel');const actions=document.querySelector('.film-overview .film-actions');
const parse=s=>{s=String(s||'').trim();if(/^[\w-]{11}$/.test(s))return s;try{const u=new URL(s);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname))return '';const id=u.hostname==='youtu.be'?u.pathname.split('/')[1]:(u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop());return /^[\w-]{11}$/.test(id)?id:''}catch{return ''}};
const trailer=parse(cfg.trailer);const full=parse(cfg.full||cfg.youtube);
const controls=document.createElement('div');controls.className='bricoss-film-switch';controls.setAttribute('role','group');controls.setAttribute('aria-label','Choose film video');
const button=(name,id)=>{const el=document.createElement('button');el.type='button';el.textContent=name;el.className='bricoss-film-switch-button';el.disabled=!id;el.title=id?'':'Video not yet available';controls.append(el);return el};
const trailerBtn=button('Watch Trailer',trailer),fullBtn=button('Watch Full Movie',full);
function select(mode){const id=mode==='trailer'?trailer:full;trailerBtn.setAttribute('aria-pressed',String(mode==='trailer'));fullBtn.setAttribute('aria-pressed',String(mode==='full'));if(!id){const info=document.createElement('p');info.textContent='This video has not been published yet.';box.replaceChildren(info);return}const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?rel=0';iframe.title=(document.getElementById('film-title')?.textContent||'BRICOSS film')+(mode==='trailer'?' trailer':' full movie');iframe.loading='lazy';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;box.replaceChildren(iframe)}
trailerBtn.addEventListener('click',()=>select('trailer'));fullBtn.addEventListener('click',()=>select('full'));
box.parentNode.insertBefore(controls,box);
if(actions){actions.querySelectorAll('a').forEach(a=>{if(/watch film/i.test(a.textContent)){a.remove()}})}
// Keep just one YouTube embed in the DOM. Switching removes the old iframe and stops playback.
select(full?'full':'trailer');
if(panel){panel.querySelectorAll('h2').forEach(h=>{if(h.textContent.trim()==='Watch on YouTube')h.remove()});panel.querySelectorAll('p').forEach(p=>{if(/Playback uses the official YouTube embed|Internet access is required/.test(p.textContent))p.remove()})}
})();
