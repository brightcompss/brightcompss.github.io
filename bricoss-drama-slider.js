(()=>{'use strict';
const track=document.getElementById('dc-slider-track');if(!track)return;
const films=Array.isArray(window.BRICOSS_DRAMA_FILMS)?window.BRICOSS_DRAMA_FILMS:[];
const safe=u=>{try{const x=new URL(u,location.href);return ['https:','http:'].includes(x.protocol)?x.href:null}catch{return null}};
const ytid=value=>{const s=String(value||'').trim();if(/^[\w-]{11}$/.test(s))return s;try{const u=new URL(s);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname))return '';return u.hostname.includes('youtu.be')?u.pathname.slice(1).split('/')[0]:u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop()}catch{return ''}};
const slugFor=f=>f.id||f.title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
films.forEach(f=>{if(!f||!f.title)return;const card=document.createElement('button');card.className='dc-slide-card';card.type='button';card.setAttribute('aria-label','View details for '+f.title);const cover=document.createElement('div');cover.className='dc-slide-cover';const imageUrl=safe(f.poster)||((()=>{const id=ytid(f.watchUrl||f.trailerUrl);return id?`https://i.ytimg.com/vi/${id}/hqdefault.jpg`:''})());if(imageUrl){const img=document.createElement('img');img.src=imageUrl;img.alt='Poster for '+f.title;img.loading='lazy';cover.append(img)}else{const title=document.createElement('span');title.textContent=f.title;cover.append(title)}const info=document.createElement('div');info.className='dc-slide-info';const n=document.createElement('strong');n.textContent=f.title;const meta=document.createElement('small');meta.textContent=[f.year,f.status].filter(Boolean).join(' · ');info.append(n,meta);card.append(cover,info);card.addEventListener('click',()=>{location.href='film-details.html?film='+slugFor(f)});track.append(card)});
const scroll=direction=>track.scrollBy({left:direction*(track.querySelector('.dc-slide-card')?.getBoundingClientRect().width+16||280),behavior:'smooth'});
document.getElementById('dc-slide-prev')?.addEventListener('click',()=>scroll(-1));
document.getElementById('dc-slide-next')?.addEventListener('click',()=>scroll(1));
})();

// BRICOSS_MOVIE_SLUG_LOOKUP_V1
