(()=>{'use strict';
const $=id=>document.getElementById(id);const names=['January','February','March','April','May','June','July','August','September','October','November','December'];const now=new Date();let year=now.getFullYear(),month=now.getMonth(),events=[];
const dateKey=(y,m,d)=>`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const dateText=s=>{if(!/^\d{4}-\d\d-\d\d$/.test(s||''))return s||'';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-UG',{day:'numeric',month:'short',year:'numeric'});};
const catClass=c=>({'Term Dates':'term','Examinations':'exam','Activities':'activity','Meetings':'meeting'}[c]||'activity');
const url=v=>{if(!v)return '';try{const x=new URL(v,location.origin);return ['https:','http:'].includes(x.protocol)?x.href:''}catch{return ''}};
const image=v=>/^\/uploads\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/i.test(v||'')?v:'';
const fmt=e=>dateText(e.date)+(e.endDate&&e.endDate!==e.date?' – '+dateText(e.endDate):'');
let selected=[];
// BRICOSS_CALENDAR_GALLERY_V1: event-specific slideshow; never reuse another event poster.
function show(e){
 $('cal-dialog-title').textContent=e.title||'School event';
 $('cal-dialog-date').textContent=fmt(e);
 $('cal-dialog-category').textContent=(e.category||'Activities')+(e.termType?' · '+e.termType:'');
 $('cal-dialog-body').textContent=e.description||'No additional details published.';
 $('cal-dialog-venue').textContent=e.venue?'Venue: '+e.venue:'';
 const pic=$('cal-dialog-poster'),stage=$('cal-dialog-gallery'),empty=$('cal-dialog-no-photo'),counter=$('cal-dialog-image-counter'),thumbnails=$('cal-dialog-thumbnails');
 const galleryPhotos=(Array.isArray(e.galleryImages)?e.galleryImages:[]).map(image).filter(Boolean);
 const images=galleryPhotos.length?galleryPhotos:[image(e.posterUrl)].filter(Boolean);
 const unique=[...new Set(images)];let index=0;
 /* BRICOSS_CALENDAR_IMAGE_SYNC_V3 */
 // Other scripts must never replace this event's selected photograph.
 if(window.__bricossCalPhotoObserver){window.__bricossCalPhotoObserver.disconnect();window.__bricossCalPhotoObserver=null;}
 const prev=$('cal-dialog-image-prev'),next=$('cal-dialog-image-next');
 function display(){
   if(!unique.length){pic.hidden=true;pic.removeAttribute('src');stage.hidden=true;empty.hidden=false;thumbnails.replaceChildren();return;}
   empty.hidden=true;stage.hidden=false;pic.hidden=false;
   pic.src=unique[index];pic.alt='Photo '+(index+1)+' of '+unique.length+' for '+(e.title||'school event');
   counter.textContent=(index+1)+' / '+unique.length;
   prev.hidden=next.hidden=unique.length<2;
   for(const [i,b] of [...thumbnails.children].entries()){b.classList.toggle('selected',i===index);b.setAttribute('aria-current',i===index?'true':'false')}
 }
 prev.onclick=()=>{index=(index-1+unique.length)%unique.length;display()};
 next.onclick=()=>{index=(index+1)%unique.length;display()};
 thumbnails.replaceChildren();
 unique.forEach((src,i)=>{const b=document.createElement('button');b.type='button';b.className='cal-photo-thumb';b.setAttribute('aria-label','View photo '+(i+1));const thumbnail=document.createElement('img');thumbnail.src=src;thumbnail.alt='';thumbnail.loading='lazy';b.append(thumbnail);b.onclick=()=>{index=i;display()};thumbnails.append(b)});
 pic.onerror=()=>{pic.hidden=true;empty.hidden=false;empty.textContent='This photograph could not be loaded. Check the uploaded image in Calendar Manager.'};
 empty.textContent='No photographs have been published for this event.';
 display();
 if(unique.length){
   const viewerObserver=new MutationObserver(()=>{
     if(!pic.isConnected)return;
     const expected=new URL(unique[index],location.origin).href;
     if(pic.src!==expected)pic.src=unique[index];
   });
   viewerObserver.observe(pic,{attributes:true,attributeFilter:['src']});
   window.__bricossCalPhotoObserver=viewerObserver;
   requestAnimationFrame(()=>{
     if(!pic.isConnected)return;
     const expected=new URL(unique[index],location.origin).href;
     if(pic.src!==expected)pic.src=unique[index];
   });
 }
 const link=$('cal-dialog-link'),u=url(e.documentUrl);link.hidden=!u;if(u)link.href=u;else link.removeAttribute('href');
 $('cal-dialog').showModal();
}
function showDay(key,items){selected=items;const host=$('cal-day-events'),head=$('cal-day-title');head.textContent='Events on '+dateText(key);host.replaceChildren();if(!items.length){host.textContent='No school events published for this date.'}for(const e of items){const b=document.createElement('button');b.type='button';b.className='cal-day-event';b.textContent=e.title+' · '+e.category;b.addEventListener('click',()=>show(e));host.append(b)}$('cal-day-panel').hidden=false;}
function eventDays(e){const out=[];if(!/^\d{4}-\d\d-\d\d$/.test(e.date||''))return out;const start=new Date(e.date+'T12:00:00'),end=new Date((e.endDate||e.date)+'T12:00:00');for(let d=new Date(start),i=0;i<366&&d<=end;i++,d.setDate(d.getDate()+1))out.push(dateKey(d.getFullYear(),d.getMonth(),d.getDate()));return out}
function render(){ $('cal-month-title').textContent=names[month]+' '+year;$('cal-year-label').textContent=year;const days=$('cal-days');days.replaceChildren();const offset=(new Date(year,month,1).getDay()+6)%7,total=new Date(year,month+1,0).getDate(),lookup=new Map();for(const e of events)for(const k of eventDays(e)){if(!lookup.has(k))lookup.set(k,[]);lookup.get(k).push(e)}for(let i=0;i<Math.ceil((offset+total)/7)*7;i++){const n=i-offset+1;if(n<1||n>total){const blank=document.createElement('div');blank.className='cal-blank';days.append(blank);continue}const key=dateKey(year,month,n),list=lookup.get(key)||[],b=document.createElement('button');b.type='button';b.setAttribute('role','gridcell');b.setAttribute('aria-label',dateText(key)+', '+list.length+' school events');const number=document.createElement('span');number.className='cal-num';number.textContent=n;b.append(number);if(key===dateKey(now.getFullYear(),now.getMonth(),now.getDate()))b.classList.add('today');if(list.length){b.classList.add('has-events');const dots=document.createElement('div');dots.className='cal-markers';for(const c of [...new Set(list.map(e=>e.category))]){const d=document.createElement('i');d.className='cal-dot '+catClass(c);dots.append(d)}b.append(dots)}b.addEventListener('click',()=>{for(const node of days.querySelectorAll('button'))node.classList.remove('selected');b.classList.add('selected');showDay(key,list)});days.append(b)}renderUpcoming()}
function renderUpcoming(){const filter=$('cal-filter').value,out=$('cal-upcoming-list');out.replaceChildren();const today=dateKey(now.getFullYear(),now.getMonth(),now.getDate());const list=events.filter(e=>(e.endDate||e.date)>=today&&(filter==='All'||e.category===filter)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,18);if(!list.length){const box=document.createElement('div');box.className='cal-empty';box.textContent='No upcoming '+(filter==='All'?'published events':filter.toLowerCase())+'.';out.append(box);return}for(const e of list){const row=document.createElement('button');row.type='button';row.className='cal-event';if(image(e.posterUrl)){const pic=document.createElement('img');pic.className='cal-event-poster';pic.src=e.posterUrl;pic.alt='';pic.loading='lazy';row.append(pic)}const text=document.createElement('div');const d=document.createElement('span');d.className='cal-event-date';d.textContent=fmt(e);const title=document.createElement('strong');title.textContent=e.title;const sub=document.createElement('small');sub.textContent=e.category+(e.venue?' · '+e.venue:'');text.append(d,title,sub);row.append(text);row.addEventListener('click',()=>show(e));out.append(row)}}
$('cal-prev').addEventListener('click',()=>{month--;if(month<0){month=11;year--}render()});$('cal-next').addEventListener('click',()=>{month++;if(month>11){month=0;year++}render()});$('cal-today').addEventListener('click',()=>{month=now.getMonth();year=now.getFullYear();render()});$('cal-filter').addEventListener('change',renderUpcoming);$('cal-dialog-close').addEventListener('click',()=>$('cal-dialog').close());$('cal-dialog').addEventListener('click',e=>{if(e.target===$('cal-dialog'))$('cal-dialog').close()});
fetch('/api/calendar').then(r=>{if(!r.ok)throw Error('Calendar unavailable');return r.json()}).then(data=>{events=Array.isArray(data.events)?data.events:[];const download=$('cal-download-link'),doc=url(data.documentUrl);if(doc){download.href=doc;download.hidden=false;$('cal-download-pending').hidden=true}const terms=events.filter(e=>e.category==='Term Dates').sort((a,b)=>a.date.localeCompare(b.date));const termHost=$('cal-terms');termHost.replaceChildren();for(const e of terms){const button=document.createElement('button');button.type='button';button.className='cal-term-item';const label=document.createElement('strong');label.textContent=(e.termName?e.termName+' · ':'')+e.title;const d=document.createElement('small');d.textContent=fmt(e);button.append(label,d);button.addEventListener('click',()=>{const parts=e.date.split('-');year=+parts[0];month=+parts[1]-1;render();show(e)});termHost.append(button)}if(!terms.length)termHost.textContent='Term opening and closing dates will appear when published.';render()}).catch(()=>{$('cal-upcoming-list').textContent='Calendar temporarily unavailable.'});render();
})();
