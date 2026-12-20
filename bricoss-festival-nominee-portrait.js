/* BRICOSS Festival Voting nominee portrait-card layout.
   Makes live nominee posters full portrait rectangles and keeps them centered. */
(()=>{
 'use strict';
 const STYLE_ID='bricoss-festival-nominee-portrait-style-v1';
 if(document.getElementById(STYLE_ID)) return;
 const style=document.createElement('style');
 style.id=STYLE_ID;
 style.textContent=`
#festival-explore #bricoss-live-nominees,
#festival-explore #fx-nominee-grid{
  display:grid !important;
  grid-template-columns:repeat(auto-fit,minmax(240px,240px)) !important;
  justify-content:center !important;
  gap:18px !important;
  min-height:0 !important;
}
#festival-explore #bricoss-live-nominees article,
#festival-explore #fx-nominee-grid article,
#festival-explore #fx-nominee-grid .br-nom,
#festival-explore #fx-nominee-grid .fvp-nominee{
  width:240px !important;
  max-width:100% !important;
  min-height:430px !important;
  border:1px solid #d5e4f4 !important;
  border-radius:18px !important;
  overflow:hidden !important;
  background:#fff !important;
  display:flex !important;
  flex-direction:column !important;
  padding:0 !important;
  color:#092a56 !important;
  box-shadow:0 8px 20px rgba(13,53,103,.12) !important;
  text-align:left !important;
}
#festival-explore #bricoss-live-nominees article img,
#festival-explore #fx-nominee-grid article img,
#festival-explore #fx-nominee-grid .br-nom img,
#festival-explore #fx-nominee-grid .fvp-nominee img{
  width:100% !important;
  height:320px !important;
  object-fit:cover !important;
  object-position:center !important;
  display:block !important;
  border-radius:0 !important;
  background:#e6f0fa !important;
}
#festival-explore #bricoss-live-nominees article strong,
#festival-explore #fx-nominee-grid article strong,
#festival-explore #fx-nominee-grid .br-nom-name,
#festival-explore #fx-nominee-grid .fvp-nominee strong{
  display:block !important;
  margin:14px 14px 6px !important;
  font-size:18px !important;
  line-height:1.2 !important;
  font-weight:850 !important;
  color:#0c2b55 !important;
}
#festival-explore #bricoss-live-nominees article p,
#festival-explore #fx-nominee-grid article p,
#festival-explore #fx-nominee-grid .br-nom-cat,
#festival-explore #fx-nominee-grid .fvp-nominee small{
  margin:0 14px 12px !important;
  font-size:13px !important;
  line-height:1.45 !important;
  color:#577092 !important;
}
#festival-explore #bricoss-live-nominees .fx-nominee-empty,
#festival-explore #fx-nominee-grid .fx-nominee-empty,
#festival-explore #bricoss-live-nominees > p:only-child,
#festival-explore #fx-nominee-grid > p:only-child{
  grid-column:1 / -1 !important;
  width:min(100%,560px) !important;
  margin:0 auto !important;
  min-height:180px !important;
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
  text-align:center !important;
  border:2px dashed #d7e3f2 !important;
  border-radius:14px !important;
  background:linear-gradient(145deg,#f5faff,#edf4ff) !important;
  padding:20px !important;
}
@media (max-width:700px){
  #festival-explore #bricoss-live-nominees,
  #festival-explore #fx-nominee-grid{grid-template-columns:repeat(auto-fit,minmax(170px,170px)) !important;gap:12px !important;}
  #festival-explore #bricoss-live-nominees article,
  #festival-explore #fx-nominee-grid article,
  #festival-explore #fx-nominee-grid .br-nom,
  #festival-explore #fx-nominee-grid .fvp-nominee{width:170px !important;min-height:320px !important;border-radius:14px !important;}
  #festival-explore #bricoss-live-nominees article img,
  #festival-explore #fx-nominee-grid article img,
  #festival-explore #fx-nominee-grid .br-nom img,
  #festival-explore #fx-nominee-grid .fvp-nominee img{height:220px !important;}
  #festival-explore #bricoss-live-nominees article strong,
  #festival-explore #fx-nominee-grid article strong,
  #festival-explore #fx-nominee-grid .br-nom-name,
  #festival-explore #fx-nominee-grid .fvp-nominee strong{font-size:15px !important;margin:10px 10px 5px !important;}
  #festival-explore #bricoss-live-nominees article p,
  #festival-explore #fx-nominee-grid article p,
  #festival-explore #fx-nominee-grid .br-nom-cat,
  #festival-explore #fx-nominee-grid .fvp-nominee small{margin:0 10px 10px !important;font-size:12px !important;}
}
@media (max-width:390px){
  #festival-explore #bricoss-live-nominees,
  #festival-explore #fx-nominee-grid{grid-template-columns:1fr !important;}
  #festival-explore #bricoss-live-nominees article,
  #festival-explore #fx-nominee-grid article,
  #festival-explore #fx-nominee-grid .br-nom,
  #festival-explore #fx-nominee-grid .fvp-nominee{width:min(260px,100%) !important;justify-self:center !important;}
}
`;
 document.head.appendChild(style);
})();
