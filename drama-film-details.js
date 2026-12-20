(()=>{'use strict';
const films=Array.isArray(window.BRICOSS_DRAMA_FILMS)?window.BRICOSS_DRAMA_FILMS:[];
const settings=window.BRICOSS_FILM_MEDIA||{};
const factsDb=window.BRICOSS_FILM_FACTS||{};
const slug=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const keyMap={'the-greedy-father-akanyama-ka-ttaata':'greedy-father','poline-the-village-girl':'poline','the-destiny-entuuko':'the-destiny','the-tough-luck-okubonaabona-sikufa':'the-tough-luck'};
const key=f=>f.id||keyMap[slug(f.title)]||slug(f.title);
const media=f=>settings[key(f)]||{};
const facts=f=>factsDb[key(f)]||{};
const page=document.getElementById('film-detail-root');if(!page)return;
const requested=new URLSearchParams(location.search).get('film')||'stolen-ties';
const film=films.find(f=>key(f)===requested||slug(f.title)===requested);
if(!film){page.innerHTML='<div class="film-wrap"><a class="film-back" href="club-drama.html">← Back to BRICOSS Drama Club</a><h1>Film not found</h1><p>Return to the movie catalogue to choose a film.</p></div>';return}
const m=media(film),factsItem=facts(film),get=id=>document.getElementById(id),put=(id,val)=>{const node=get(id); if(node) node.textContent=val||''};
const validUrl=value=>{try{const u=new URL(String(value||''),location.href);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
const youtubeId=value=>{const s=String(value||'').trim();if(/^[\w-]{11}$/.test(s))return s;try{const u=new URL(s);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname))return '';let id=u.hostname.includes('youtu.be')?u.pathname.slice(1).split('/')[0]:u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop();return /^[\w-]{11}$/.test(id)?id:''}catch{return ''}};
const posterFallback = (()=>{
  const provided=validUrl(m.poster||film.poster);
  if(provided) return provided;
  const id=youtubeId(m.full||m.youtube||film.watchUrl||m.trailer||film.trailerUrl);
  return id?`https://i.ytimg.com/vi/${id}/hqdefault.jpg`:'';
})();
const synopsis=factsItem.synopsis||m.synopsis||film.description||'Further production information will be published when confirmed.';
const short=factsItem.short||m.synopsis||film.description||'Further production information will be published when confirmed.';
const posterBox=document.querySelector('.film-poster');
const img=get('film-poster-img');
const fallback=get('film-poster-fallback');
if(img){
  if(posterFallback){img.hidden=false;img.src=posterFallback;img.alt='Poster for '+film.title;img.onerror=()=>{img.hidden=true;if(fallback)fallback.hidden=false}; if(fallback)fallback.hidden=true}
  else {img.hidden=true; if(fallback)fallback.hidden=false}
}
put('film-poster-fallback',film.title);
put('film-title',film.title);document.title=film.title+' | BRICOSS Drama Club';
put('film-meta',[film.year,film.category,film.status].filter(Boolean).join(' · '));
put('film-description',short);
put('film-synopsis',synopsis);
put('film-year',film.year||'To be confirmed');
put('film-category',film.category||'Film');
put('film-credits',m.credits||'Credits to be confirmed');
const heroActions=document.querySelector('.film-overview .film-actions');
if(heroActions){
  heroActions.replaceChildren();
  const more=document.createElement('a');more.className='film-action secondary';more.href='#film-synopsis-section';more.textContent='More information';heroActions.append(more);
}
const shareActions=document.querySelector('aside .film-panel .film-actions')||document.querySelector('#film-share')?.parentElement;
const fullUrl=validUrl(m.full||m.youtube||film.watchUrl);
const trailerUrl=validUrl(m.trailer||film.trailerUrl);
const downloadUrl=validUrl(m.download);
if(shareActions){
  const shareBtn=get('film-share'); if(shareBtn) shareBtn.textContent='Share / Copy link';
  let openYoutube=get('film-youtube-link'); if(openYoutube){openYoutube.hidden=!fullUrl; openYoutube.textContent='Open on YouTube'; if(fullUrl) openYoutube.href=fullUrl;}
  let download=document.getElementById('film-download-link');
  if(!download){download=document.createElement('a');download.id='film-download-link';download.className='film-action secondary';download.target='_blank';download.rel='noopener noreferrer';download.textContent='Download Movie';shareActions.append(download)}
  if(downloadUrl){download.href=downloadUrl; download.hidden=false; download.title='Opens the official movie source in a new tab';} else download.hidden=true;
}
const link=location.href;const share=get('film-share');
if(share){share.onclick=()=>{if(navigator.share)navigator.share({title:film.title,url:link}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>{share.textContent='Link copied'}).catch(()=>{share.textContent='Copy address bar link'})}}
const similar=get('film-similar');
if(similar){
  similar.replaceChildren();
  const leftColumn=similar.closest('section');
  const grid=page.querySelector('.film-grid');
  if(leftColumn && grid){leftColumn.classList.add('film-panel-wide');grid.insertAdjacentElement('afterend',leftColumn)}
  const otherFilms=films.filter(x=>x!==film).slice(0,6);
  for(const other of otherFilms){
    const a=document.createElement('a');a.href='film-details.html?film='+encodeURIComponent(key(other));a.className='film-similar-card';
    const thumb=document.createElement('div');thumb.className='film-similar-thumb';
    const im=document.createElement('img');im.alt='Poster for '+other.title;im.loading='lazy';
    const om=settings[key(other)]||{};
    const poster=validUrl(om.poster||other.poster) || (youtubeId(om.full||om.youtube||other.watchUrl||om.trailer||other.trailerUrl)?`https://i.ytimg.com/vi/${youtubeId(om.full||om.youtube||other.watchUrl||om.trailer||other.trailerUrl)}/hqdefault.jpg`:'');
    if(poster){im.src=poster; thumb.append(im)}
    else {const text=document.createElement('span');text.textContent=other.title;thumb.append(text)}
    const txt=document.createElement('span');txt.className='film-similar-label';
    const title=document.createElement('strong');title.textContent=other.title;
    const year=document.createElement('small');year.textContent=[other.year,other.category].filter(Boolean).join(' · ');
    txt.append(title,year);a.append(thumb,txt);similar.append(a)
  }
}
const synopsisSection=get('film-synopsis-section'); if(synopsisSection && !synopsis.trim()) synopsisSection.hidden=true;
})();

// BRICOSS_MOVIE_SLUG_LOOKUP_V1
