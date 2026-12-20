/* BRICOSS_EVENTS_EDITOR_SOURCE_FIX_V1 */
/* BRICOSS_MANAGE_PAGE_V1: shared public-page editing link and safe content overlays. */
(()=>{'use strict';
 const filename=decodeURIComponent(location.pathname.split('/').pop()||'index.html');
 const publicPages=new Set(['index.html','about.html','staff.html','academics.html','o-level.html','a-level.html','admissions.html','facilities.html','school-fees-structure.html','admission-requirements.html','how-to-pay-school-fees.html','contact.html','prefects.html','prefect-elections.html','voting-booth.html','school-calendar.html','co-curricular.html','clubs.html','club-music.html','club-drama.html','club-science.html','club-debating.html','club-pathfinder.html','houses.html','sports.html','culture-talent.html','choirs.html','events.html','adverts.html','news.html','gallery.html','tours.html','festival-vote.html','festival-ballot.html','film-details.html']);
 if(!publicPages.has(filename))return;
 const fields=()=>[...document.querySelectorAll('h1,h2,h3,h4,p,li,figcaption,img')].filter(el=>!el.closest('header,footer,nav,script,style,[data-bricoss-manage-link],.bricoss-manage-tool')&&!el.closest('[contenteditable]')&&(!el.closest('button,a')||el.tagName==='IMG')&&(el.tagName==='IMG'||(el.children.length===0&&el.textContent.trim().length>0))).slice(0,200);
 window.BRICOSS_MANAGE_FIELDS=fields;
 const apply=(items)=>{const els=fields();for(const item of items||[]){if(!Number.isInteger(item.index)||item.index<0||item.index>=els.length)continue;const el=els[item.index];if(item.type==='text'&&el.tagName!=='IMG')el.textContent=item.value;else if(item.type==='image'&&el.tagName==='IMG'&&/^\/(uploads|assets)\/[a-z0-9/_-]+\.(png|jpe?g|webp)$/i.test(item.value))el.src=item.value;}};
 async function load(){try{const response=await fetch('/api/page-manage/content?page='+encodeURIComponent(filename),{cache:'no-store'});if(response.ok){const data=await response.json();apply(data.items)}}catch(e){console.warn('BRICOSS page editing unavailable',e)}}
 const specialistEditors={
  'prefects.html':'prefects-manage.html',
  'clubs.html':'clubs-admin.html',
  'tours.html':'tours-admin.html',
  'co-curricular.html':'co-curricular-admin.html',
  'school-calendar.html':'calendar-admin.html',
  'events.html':'calendar-admin.html',
  'houses.html':'houses-admin.html',
  'prefect-elections.html':'bricoss-prefect-election-editor.html',
  'voting-booth.html':'election-admin.html',
  'festival-vote.html':'festival-page-admin.html',
  'festival-ballot.html':'festival-ballot-admin.html',
  'admissions.html':'admissions-admin.html',
  'how-to-pay-school-fees.html':'admin-fee-payment-settings.html',
  'staff.html':'admin.html'
 };
 function addLink(){
  if(document.querySelector('[data-bricoss-manage-link]'))return;
  const specialist=specialistEditors[filename];
  const target=specialist?'/'+specialist+'?from='+encodeURIComponent('/'+filename):'/page-editor.html?page='+encodeURIComponent(filename);
  // The School Clubs hero already has its own management link: reuse it, don't duplicate.
  const clubManage=filename==='clubs.html'?document.getElementById('clubsManage'):null;
  if(clubManage){clubManage.href=target;clubManage.textContent='✎ Manage School Clubs';clubManage.dataset.bricossManageLink='1';return;}
  const marker=document.querySelector('main h1, main h2, section h1, section h2, h1, h2');if(!marker)return;
  const wrap=document.createElement('div');wrap.dataset.bricossManageLink='1';
  wrap.style.cssText='display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;max-width:1240px;margin:6px auto;padding:0 12px;position:relative;z-index:10';
  const makeLink=(href,label)=>{const a=document.createElement('a');a.href=href;a.textContent=label;a.style.cssText='display:inline-block;padding:7px 12px;border-radius:8px;border:1px solid #c7d7e9;color:#0c3765;background:#fff;font:700 13px system-ui,sans-serif;text-decoration:none';wrap.append(a)};
  makeLink(target,specialist?'✎ Manage '+(filename==='events.html'?'Events & Posters':filename==='co-curricular.html'?'Co-curricular Activities':filename==='tours.html'?'Tours & Travels':filename==='school-calendar.html'?'School Calendar':filename==='admissions.html'?'Admissions':filename==='houses.html'?'School Houses':filename==='staff.html'?'Staff':filename==='how-to-pay-school-fees.html'?'Payment Settings':'This Page'):'✎ Manage This Page');
  if(specialist){makeLink('/page-editor.html?page='+encodeURIComponent(filename),'Edit Page Text & Images');}
  const parent=marker.parentNode;if(parent)parent.insertBefore(wrap,marker);
 }
 async function status(){try{const r=await fetch('/api/admin/status',{cache:'no-store'});if(r.ok&&(await r.json()).authenticated)addLink()}catch{}}
 const start=()=>{load();status();};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
