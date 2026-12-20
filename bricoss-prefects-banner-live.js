(()=>{'use strict';
const section=document.querySelector('.px-hero');if(!section)return;
fetch('/api/prefects-banner',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(data.banner){section.style.setProperty('background-image',`url(${JSON.stringify(data.banner)})`,'important');}}).catch(()=>{});
})();
