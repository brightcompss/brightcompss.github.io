/* BRICOSS_PREFECT_ELECTION_PAGE_CMS_V1 public display */
(()=>{'use strict';
const safeUrl=(v,fallback)=>{if(typeof v!=='string')return fallback;v=v.trim();if(/^(?:[a-z0-9][a-z0-9/_\.\-]*\.html(?:#[a-z0-9_-]+)?|\/uploads\/[a-z0-9-]+\.(?:png|jpg|jpeg|webp)|assets\/[a-z0-9/_\-.]+\.(?:png|jpg|jpeg|webp))$/i.test(v)&&!v.includes('..'))return v;return fallback};
function initialise(d){if(!d||typeof d!=='object')return;
 const visual=document.querySelector('.bx-image-hero-visual');
 if(visual){const img=visual.querySelector('img');if(img&&d.banner)img.src=safeUrl(d.banner,img.getAttribute('src'));}
 else{const area=document.querySelector('.bev-banner, .pref-vote-hero, .pref-election-hero');if(area&&d.banner){area.style.backgroundImage='linear-gradient(90deg,rgba(0,21,57,.35),rgba(0,21,57,.08)),url("'+safeUrl(d.banner,'')+'")';area.style.backgroundSize='cover';area.style.backgroundPosition='center';}}
 const vote=safeUrl(d.voteLink,'voting-booth.html'),posters=safeUrl(d.posterLink,'#bx-candidates');
 const targets=[...document.querySelectorAll('a')].filter(a=>/vote your leader|view candidate posters/i.test((a.textContent||'')+' '+(a.getAttribute('aria-label')||'')));
 for(const a of targets){const isVote=/vote your leader/i.test((a.textContent||'')+' '+(a.getAttribute('aria-label')||''));a.href=isVote?vote:posters;}
 for(const a of document.querySelectorAll('.bx-image-hotspot-vote'))a.href=vote;
 for(const a of document.querySelectorAll('.bx-image-hotspot-posters'))a.href=posters;
 let host=document.querySelector('.bx-image-hero-visual,.bev-banner-inner,.pref-vote-hero');
 if(host){const existing=document.getElementById('bricoss-election-dynamic-copy');if(existing)existing.remove();
 const show=[d.title,d.subtitle,d.description].some(x=>String(x||'').trim());if(show){const node=document.createElement('div');node.id='bricoss-election-dynamic-copy';node.style.cssText='position:absolute;left:3%;bottom:7%;max-width:min(520px,42%);padding:12px 18px;border-radius:10px;background:rgba(5,29,68,.85);color:white;z-index:3;pointer-events:none';
 if(getComputedStyle(host).position==='static')host.style.position='relative';
 if(d.title){const h=document.createElement('h2');h.textContent=d.title;h.style='font-size:clamp(20px,2.7vw,38px);margin:0 0 6px';node.appendChild(h)}
 if(d.subtitle){const p=document.createElement('p');p.textContent=d.subtitle;p.style='font-weight:700;color:#ffd34e;margin:0 0 6px';node.appendChild(p)}
 if(d.description){const p=document.createElement('p');p.textContent=d.description;p.style='margin:0;font-size:clamp(12px,1vw,16px)';node.appendChild(p)}host.appendChild(node);
 const style=document.createElement('style');style.textContent='@media(max-width:760px){#bricoss-election-dynamic-copy{position:relative!important;left:auto!important;bottom:auto!important;max-width:100%!important;border-radius:0!important}}';document.head.appendChild(style);
 }}
}
fetch('/api/prefect-election-page',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(initialise).catch(()=>{});
})();
