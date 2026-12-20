(()=>{'use strict';const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x};const safeLink=(str,prefix)=>typeof str==='string'&&str.trim()?prefix+str.trim().replace(/\s/g,''):null;fetch('/api/content',{cache:'no-store'}).then(r=>r.json()).then(data=>{const title=document.querySelector('.hero-copy h1'),intro=document.querySelector('.hero-copy > p');if(title&&data.heroTitle)title.textContent=data.heroTitle;if(intro&&data.heroText)intro.textContent=data.heroText;const appTitle=document.querySelector('.app-intro h1');if(appTitle&&data.heroTitle)appTitle.textContent=data.heroTitle;const appText=document.querySelector('.app-intro > p');if(appText&&data.heroText)appText.textContent=data.heroText;
 const news=document.querySelector('#news .news-card');if(news){news.replaceChildren();for(const item of [...(data.notices||[])].reverse()){const card=el('article','dynamic-item'),h=el('h3','',item.title),dt=el('small','',item.date),p=el('p','',item.body);card.append(dt,h,p);news.append(card)}if(!data.notices?.length)news.append(el('p','','No notices have been published.'))}
 const events=document.getElementById('events-content');if(events){for(const item of [...(data.events||[])].reverse()){const card=el('article','dynamic-item');card.append(el('small','',item.date),el('h3','',item.title),el('p','',item.body));events.append(card)}if(!data.events?.length)events.append(el('p','','Upcoming events will be announced here.'))}
 const gallery=document.querySelector('#gallery .gallery-placeholders');if(gallery&&data.gallery?.length){gallery.replaceChildren();for(const item of data.gallery){const card=el('figure','gallery-actual'),img=el('img'),caption=el('figcaption','',item.title);if(!/^\/uploads\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/i.test(item.image||''))continue;img.src=item.image;img.alt=item.title;img.loading='lazy';card.append(img,caption);gallery.append(card)}}
 const contact=document.querySelector('.contact-hint');if(contact){const bits=[];if(data.phone){const a=el('a','',data.phone);a.href=safeLink(data.phone,'tel:');bits.push(a)}if(data.email){const a=el('a','',data.email);a.href=safeLink(data.email,'mailto:');bits.push(a)}if(bits.length)contact.replaceChildren(...bits.map((x,i)=>i? [document.createTextNode(' · '),x]:x).flat())}
 }).catch(()=>{});})();

/* Footer contact fields use existing admin-managed content. */
(()=>{const box=document.getElementById('footerContactDetails');if(!box)return;const year=document.getElementById('footerYear');if(year)year.textContent=String(new Date().getFullYear());fetch('/api/content',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()}).then(d=>{const phone=typeof d.phone==='string'?d.phone.trim():'';const email=typeof d.email==='string'?d.email.trim():'';if(!phone&&!email)return;box.replaceChildren();if(phone){const p=document.createElement('p'),a=document.createElement('a');a.textContent='☎ '+phone;a.href='tel:'+phone.replace(/[^+0-9]/g,'');p.append(a);box.append(p)}if(email){const p=document.createElement('p'),a=document.createElement('a');a.textContent='✉ '+email;a.href='mailto:'+email;p.append(a);box.append(p)}}).catch(()=>{});})();

/* BRICOSS_HOMEPAGE_NEW_LAYOUT_ADMIN_SYNC_2026: show administrator-published homepage text on the current ESS layout. */
(()=>{'use strict';
  const title=document.getElementById('ess-title'),tagline=document.querySelector('.ess-hero-tagline');
  if(!title&&!tagline)return;
  fetch('/api/content?homeSync='+Date.now(),{cache:'no-store',credentials:'same-origin'})
    .then(r=>{if(!r.ok)throw Error('Could not load published homepage content');return r.json()})
    .then(d=>{
      const t=typeof d.heroTitle==='string'?d.heroTitle.trim():'';
      const p=typeof d.heroText==='string'?d.heroText.trim():'';
      // Preserve school identity for untouched legacy defaults.
      if(title&&t&&t!=='A place to learn, grow and belong.')title.textContent=t;
      if(tagline&&p&&p!=='Welcome to BRICOSS, Maddu–Gomba. Discover our O-Level and A-Level programmes, school life and admissions information.')tagline.textContent=p;
    }).catch(e=>console.warn('BRICOSS homepage content:',e.message));
})();
