/* Admissions preview only. No applicant data is collected or sent to a server. */
(()=>{
  "use strict";
  const app=document.getElementById("application-form");
  if(!app)return;
  const cls=document.getElementById("adm-applying-class");
  const title=document.getElementById("academic-upload-title");
  const help=document.getElementById("academic-upload-help");
  const updateAcademic=()=>{
    const selected=cls?.value || "";
    if(["S.1","S.2","S.3","S.4"].includes(selected)){
      title.textContent="Upload PLE result slip (required for O-Level)";
      help.textContent="Attach a clear copy of the applicant’s Primary Leaving Examination (PLE) result slip.";
    }else if(["S.5","S.6"].includes(selected)){
      title.textContent="Upload UCE result slip (required for A-Level)";
      help.textContent="Attach a clear copy of the applicant’s Uganda Certificate of Education (UCE) result slip.";
    }else{
      title.textContent="Upload PLE or UCE result slip";
      help.textContent="O-Level applicants: copy of PLE result slip. A-Level applicants: copy of UCE result slip.";
    }
  };
  cls?.addEventListener("change",updateAcademic);
  app.querySelectorAll("input[type=checkbox][data-upload]").forEach(box=>{
    const panel=document.getElementById(box.dataset.upload);
    if(!panel)return;
    const sync=()=>{panel.hidden=!box.checked;};
    box.addEventListener("change",sync);
    sync();
  });
  updateAcademic();
})();
