/* BRICOSS Festival Voting category-centre layout, using published server data.
   Display-only; does not modify festival data, ballots, or security rules. */
(()=>{
 'use strict';
 const CSS_ID='bricoss-category-centre-style-v1', PANEL_ID='bricoss-category-centre-v1';
 if(!document.getElementById(CSS_ID)){
  const style=document.createElement('style');style.id=CSS_ID;
  style.textContent=`
/* Hide the duplicated QR panel and outdated category listing. Keep the original ballot CTA + QR. */
#festival-explore #bricoss-live-qr{display:none!important}
#festival-explore > .fx-section-heading,#festival-explore > .fx-category-row,#festival-explore > #bricoss-live-categories,#festival-explore > .fx-proposed{display:none!important}
#${PANEL_ID}{margin:24px 0 28px;background:linear-gradient(125deg,#08264f 0%,#0d3a70 55%,#08264f 100%);border:2px solid #e0b343;border-radius:24px;padding:24px 20px 31px;box-shadow:0 12px 26px rgba(4,30,63,.16);position:relative;overflow:hidden;isolation:isolate;text-align:center;color:#fff}
#${PANEL_ID}::after{content:'';position:absolute;left:-10%;right:-10%;bottom:-37px;height:90px;border-top:7px solid #ffc33f;border-radius:50% 50% 0 0;background:linear-gradient(90deg,#e5a41d,#ffc94e 22%,transparent 50%,#ffc94e 78%,#e5a41d);opacity:.85;z-index:-1}
#${PANEL_ID} .bcc-title{margin:0;color:white;font-weight:850;font-size:clamp(24px,3vw,40px);line-height:1.15}
#${PANEL_ID} .bcc-cup{color:#ffca45;font-size:35px;vertical-align:middle;margin-right:10px}
#${PANEL_ID} .bcc-sub{margin:8px 0 23px;color:#e6eef8;font-size:clamp(14px,1.3vw,17px)}
#${PANEL_ID} .bcc-cards{display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:18px;max-width:1210px;margin:0 auto}
#${PANEL_ID} .bcc-card{flex:0 1 232px;width:232px;max-width:100%;min-height:316px;display:flex;flex-direction:column;overflow:hidden;border:2px solid #ffc333;border-radius:21px;background:linear-gradient(#fff,#fff5e8);box-shadow:0 8px 21px #001a3960;transition:transform .2s,box-shadow .2s;color:#0a2853;text-decoration:none}
#${PANEL_ID} .bcc-card:hover,#${PANEL_ID} .bcc-card:focus-visible{transform:translateY(-5px);box-shadow:0 15px 26px #00152f75}
#${PANEL_ID} .bcc-poster{height:235px;width:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#fdfefe 10%,#fff0cc 95%);position:relative;overflow:hidden}
#${PANEL_ID} .bcc-poster img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}
#${PANEL_ID} .bcc-placeholder{font-size:68px;color:#d7a127;line-height:1}
#${PANEL_ID} .bcc-name{display:flex;align-items:center;justify-content:center;flex:1;padding:11px 10px 8px;font-size:18px;font-weight:850;line-height:1.2;overflow-wrap:anywhere;color:#09264e}
#${PANEL_ID} .bcc-vote{align-self:center;margin:0 10px 14px;display:inline-flex;align-items:center;justify-content:center;background:#ffc640;color:#071d3c;border-radius:11px;padding:11px 20px;font-weight:850;font-size:15px;min-width:140px}
#${PANEL_ID} .bcc-empty{border:1px dashed #efce77;border-radius:14px;background:#ffffff12;padding:18px 23px;max-width:530px;margin:0 auto;color:#f5f7fd}
@media(max-width:650px){#${PANEL_ID}{margin:18px 0;padding:20px 12px 25px;border-radius:17px}#${PANEL_ID} .bcc-cards{gap:12px}#${PANEL_ID} .bcc-card{flex-basis:min(210px,calc(50% - 8px));min-height:280px}#${PANEL_ID} .bcc-poster{height:185px}#${PANEL_ID} .bcc-name{font-size:15px}#${PANEL_ID} .bcc-vote{font-size:13px;padding:10px 12px;min-width:0} }
@media(max-width:390px){#${PANEL_ID} .bcc-card{flex-basis:240px}#${PANEL_ID} .bcc-poster{height:235px}}
`;
  document.head.appendChild(style);
 }
 const allowedImage=url=>typeof url==='string'&&(/^(\/uploads\/[a-z0-9-]+\.(?:png|jpe?g|webp))$/i.test(url)||/^(?:\.\/)?[a-z0-9_./-]+\.(?:png|jpe?g|webp)$/i.test(url)&&!url.includes('..'));
 function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
 function locate(){const main=document.getElementById('festival-explore');if(!main)return null;let panel=document.getElementById(PANEL_ID);if(!panel){panel=make('section');panel.id=PANEL_ID;panel.setAttribute('aria-label','Published festival voting categories');const heading=make('h2','bcc-title');const icon=make('span','bcc-cup','🏆');icon.setAttribute('aria-hidden','true');heading.append(icon,document.createTextNode('Voting Categories'));panel.append(heading,make('p','bcc-sub','Select a category to view its details and nominees.'));const cards=make('div','bcc-cards');cards.id='bcc-live-cards';panel.append(cards);}
  const ballot=document.getElementById('br-festival-vote');if(ballot&&panel.previousElementSibling!==ballot)ballot.insertAdjacentElement('afterend',panel);else if(!panel.isConnected)main.prepend(panel);
  // The legacy QR and old category rows may be repainted by other scripts; CSS keeps them hidden.
  return panel;
 }
 async function update(){const panel=locate();if(!panel)return;const area=panel.querySelector('#bcc-live-cards');if(!area)return;
  try{
   const response=await fetch('/api/festival-content',{cache:'no-store',credentials:'same-origin'});if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.json(),categories=Array.isArray(data.categories)?data.categories.filter(c=>c&&c.published!==false):[];
   const fragment=document.createDocumentFragment();
   if(!categories.length)fragment.append(make('p','bcc-empty','Official voting categories will appear here when published by the administrator.'));
   for(const c of categories){const card=make('a','bcc-card');card.href='/festival-vote.html?category='+encodeURIComponent(String(c.id||''));card.setAttribute('aria-label','View nominees in '+String(c.name||'festival category'));const media=make('div','bcc-poster');if(allowedImage(c.image)){const img=make('img');img.src=c.image;img.alt=String(c.name||'')+' category poster';img.loading='lazy';media.append(img)}else{const star=make('span','bcc-placeholder','🏆');star.setAttribute('aria-hidden','true');media.append(star)}card.append(media,make('strong','bcc-name',String(c.name||'Festival Category')),make('span','bcc-vote','View Nominees →'));fragment.append(card)}
   area.replaceChildren(fragment);
  }catch(e){if(!area.children.length)area.append(make('p','bcc-empty','Categories could not be loaded. Refresh the page or check the BRICOSS server.'));console.warn('Festival categories:',e)}
 }
 function start(){locate();update();setInterval(update,10000);setTimeout(locate,800)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* BRICOSS_CATEGORY_DETAILS_V13 */
