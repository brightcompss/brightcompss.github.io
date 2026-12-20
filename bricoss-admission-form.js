/* BRICOSS admissions. Applicant information remains in memory until explicitly sent.
 * Public GitHub Pages never stores application records. The receiving service is optional.
 */
(()=>{
"use strict";
const form=document.getElementById("adm-online-form");
if(!form)return;
const $=id=>document.getElementById(id);
const cls=$("adm-applying-class");
const endpoint=String(window.BRICOSS_ADMISSIONS_EMAIL_ENDPOINT||"").trim();
const automatic=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint);
const keys=[["fullName","Full name"],["age","Age (years)"],["gender","Gender"],["district","District / Area"],["phone","Phone number"],["whatsapp","WhatsApp number"],["email","Email address"],["currentSchool","Current / Previous school"],["currentClass","Current class / level"],["applyingClass","Class applying for"],["reportDate","Expected reporting date"],["guardianName","Parent / Guardian name"],["guardianContact","Parent / Guardian contact"],["consentDate","Declaration / Consent date"]];
const docTypes=[["academic","Academic result slip",3],["report","Recent results slip / report card",3],["transfer","Transfer letter / recommendation",2],["other","Other supporting document",2]];
let reviewData=null,requestId=null,sending=false;
const newRequestId=()=>crypto.randomUUID?.()||[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("");
const dateToday=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Kampala",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).reduce((a,x)=>(a[x.type]=x.value,a),{});
const t=dateToday();$("adm-consent-date").max=t.year+"-"+t.month+"-"+t.day;
const showStatus=(id,message)=>{let e=$(id);e.textContent=message;e.hidden=!message;};
function updateAcademic(){
 const requiredO=["S.1","S.2","S.3","S.4"].includes(cls.value),requiredA=["S.5","S.6"].includes(cls.value);
 const title=$("academic-upload-title"),help=$("academic-upload-help");
 title.textContent=requiredO?"Upload PLE result slip (required for O-Level)":requiredA?"Upload UCE result slip (required for A-Level)":"Upload PLE or UCE result slip";
 help.textContent=requiredO?"Attach a clear copy of the applicant’s Primary Leaving Examination (PLE) result slip.":requiredA?"Attach a clear copy of the applicant’s Uganda Certificate of Education (UCE) result slip.":"O-Level applicants: copy of PLE result slip. A-Level applicants: copy of UCE result slip.";
}
function validateFile(box,input,maxMB,id){
 const file=input.files?.[0];input.setCustomValidity("");
 const status=$("offline-"+id);
 if(!file){status.textContent="Select a clear copy of this document.";return !box.checked;}
 if(file.size===0||file.size>maxMB*1024*1024){input.setCustomValidity("Select a non-empty file no larger than "+maxMB+" MB.");status.textContent=input.validationMessage;return false;}
 if(!/\.(pdf|png|jpe?g)$/i.test(file.name)||file.type&&!["application/pdf","image/png","image/jpeg","application/octet-stream"].includes(file.type)){input.setCustomValidity("Only PDF, JPG, JPEG and PNG are accepted.");status.textContent=input.validationMessage;return false;}
 status.textContent="Selected: "+file.name+" ("+(file.size/1024/1024).toFixed(2)+" MB)."+(automatic?" Ready for submission.":" Keep this original file to attach to your email.");
 return true;
}
function syncDocument(id,limit){
 const box=$("check-"+id),input=$("file-"+id),panel=$("upload-"+id);
 const enabled=box.checked;panel.hidden=!enabled;input.disabled=!enabled;input.required=enabled;
 if(!enabled){input.value="";input.setCustomValidity("");$("offline-"+id).textContent="Select a clear copy of this document.";}
 else validateFile(box,input,limit,id);
}
for(const [id,,limit] of docTypes){
 const box=$("check-"+id),file=$("file-"+id);
 box.addEventListener("change",()=>syncDocument(id,limit));
 file.addEventListener("change",()=>{validateFile(box,file,limit,id);if(!file.checkValidity()&&!validationActive)file.reportValidity();});
 syncDocument(id,limit);
}
cls.addEventListener("change",updateAcademic);updateAcademic();
if(automatic){
 $("adm-submission-notice").querySelector("div").textContent="Complete your application online. Review and submit your application securely to brightcompss@gmail.com.";
 $("adm-manual-email").hidden=true;$("adm-automatic-email").hidden=false;
}
function verifyPhones(){
 for(const key of ["phone","whatsapp","guardianContact"]){
  const el=form.elements[key],value=el.value.trim();
  const valid=!value||(/^[+\d\s()-]+$/.test(value)&&value.replace(/\D/g,"").length>=7&&value.replace(/\D/g,"").length<=15);
  el.setCustomValidity(valid?"":"Enter a valid telephone number with 7–15 digits.");
 }
}
for(const key of ["phone","whatsapp","guardianContact"])form.elements[key].addEventListener("input",verifyPhones);
// Persistent, accessible field-level errors replace the generic browser popup.
// Validate every relevant field, then focus the first problem without clearing entered data.
let validationActive=false;
function academicLabel(){
 if(["S.1","S.2","S.3","S.4"].includes(cls.value))return "PLE result slip";
 if(["S.5","S.6"].includes(cls.value))return "UCE result slip";
 return "PLE / UCE result slip";
}
function fieldMessage(el,label){
 const v=el.validity;
 if(v.badInput)return "Enter a valid "+(el.type==="number"?"number":el.type==="date"?"date":"value")+".";
 if(el.required&&(v.valueMissing||!String(el.value||"").trim())){
   if(el.tagName==="SELECT")return "Select an option.";
   if(el.type==="date")return "Choose a date.";
   return "This field is required.";
 }
 if(v.customError)return el.validationMessage;
 if(v.typeMismatch&&el.type==="email")return "Enter a valid email address (for example, name@example.com).";
 if(v.rangeUnderflow)return el.type==="date"?"Choose a date on or after "+el.min+".":"Enter a value of at least "+el.min+".";
 if(v.rangeOverflow)return el.type==="date"?"Choose a date on or before "+el.max+".":"Enter a value no greater than "+el.max+".";
 if(v.stepMismatch)return el.type==="number"?"Enter a whole number.":"Enter a valid value.";
 if(v.tooLong)return "Use no more than "+el.maxLength+" characters.";
 if(v.tooShort)return "Use at least "+el.minLength+" characters.";
 if(v.patternMismatch)return el.validationMessage||"Enter the requested format.";
 return !v.valid?(el.validationMessage||"Correct this field."):"";
}
function getIssues(){
 const issues=[];
 const add=(el,label,message)=>{if(message)issues.push({el,label,message});};
 for(const [key] of keys)form.elements[key].setCustomValidity("");
 verifyPhones();
 for(const [key,label] of keys){
   if(key==="consentDate")continue;
   const el=form.elements[key];
   add(el,label,fieldMessage(el,label));
 }
 let totalBytes=0,firstDocument=null;
 for(const [id,label,limit] of docTypes){
   const box=$("check-"+id),input=$("file-"+id),name=id==="academic"?academicLabel():label;
   const valid=validateFile(box,input,limit,id);
   if(box.required&&!box.checked){add(box,name,"Select this required document and upload a copy.");continue;}
   if(!box.checked)continue;
   if(!input.files?.[0]){add(input,name,"Upload a copy of this document.");continue;}
   totalBytes+=input.files[0].size;firstDocument=firstDocument||input;
   if(!valid||!input.validity.valid)add(input,name,input.validationMessage||"Select an accepted file within the size limit.");
 }
 if(totalBytes>10*1024*1024&&firstDocument)add(firstDocument,"Supporting documents","The combined file size must not exceed 10 MB. Remove or compress a document.");
 const consent=$("adm-consent");
 if(!consent.checked)add(consent,"Declaration / Consent","Tick the box to sign the declaration.");
 const consentDate=form.elements.consentDate;
 add(consentDate,"Declaration / Consent date",fieldMessage(consentDate,"Declaration / Consent date"));
 return issues;
}
function jumpToIssue(el){
 el.scrollIntoView({behavior:"smooth",block:"center"});
 try{el.focus({preventScroll:true});}catch(_){el.focus();}
}
function clearValidation(){
 for(const el of form.querySelectorAll("[data-adm-error-description]")){
  const id=el.dataset.admErrorDescription;
  const remaining=(el.getAttribute("aria-describedby")||"").split(/\s+/).filter(x=>x&&x!==id);
  if(remaining.length)el.setAttribute("aria-describedby",remaining.join(" "));else el.removeAttribute("aria-describedby");
  el.removeAttribute("aria-invalid");el.removeAttribute("data-adm-error-description");
  el.closest(".adm-field,.adm-check,.adm-upload-panel")?.classList.remove("adm-invalid-field");
 }
 form.querySelectorAll(".adm-error-message").forEach(el=>el.remove());
 $("adm-validation-list").replaceChildren();
 $("adm-validation-summary").hidden=true;
}
function renderValidation(issues,focusFirst){
 clearValidation();
 if(!issues.length)return;
 const list=$("adm-validation-list");
 const grouped=new Map();
 for(const issue of issues){
   if(!grouped.has(issue.el))grouped.set(issue.el,[]);
   grouped.get(issue.el).push(issue);
 }
 let index=0;
 for(const [el,entries] of grouped){
   const id="adm-inline-error-"+(++index);
   const error=document.createElement("span");error.id=id;error.className="adm-error-message";
   error.textContent=entries.map(x=>x.message).join(" ");
   el.dataset.admErrorDescription=id;
   const described=(el.getAttribute("aria-describedby")||"").trim();
   el.setAttribute("aria-describedby",described?described+" "+id:id);
   el.setAttribute("aria-invalid","true");
   const label=el.closest(".adm-field,.adm-check");
   (label||el.closest(".adm-upload-panel"))?.classList.add("adm-invalid-field");
   // Place checkbox feedback below its full label and other feedback below the input.
   (el.type==="checkbox"&&label?label:el).insertAdjacentElement("afterend",error);
   for(const entry of entries){
     const li=document.createElement("li"),button=document.createElement("button");
     button.type="button";button.className="adm-error-link";button.textContent=entry.label+": "+entry.message;
     button.addEventListener("click",()=>jumpToIssue(el));li.append(button);list.append(li);
   }
 }
 const n=grouped.size;
 $("adm-validation-title").textContent=n===1?"1 field needs attention. Select the error to go directly to it.":n+" fields need attention. Select an error to go directly to it.";
 $("adm-validation-summary").hidden=false;
 if(focusFirst)jumpToIssue(issues[0].el);
}
function collect(){
 validationActive=true;
 const issues=getIssues();renderValidation(issues,true);
 if(issues.length)return null;
 const fields={};
 for(const [key] of keys)fields[key]=String(form.elements[key].value||"").trim();
 fields.consent=$("adm-consent").checked;
 fields.website=String(form.elements.website.value||"");
 const attachments=docTypes.filter(([id])=>$("check-"+id).checked).map(([id,label])=>({id,label,file:$("file-"+id).files[0]}));
 return {fields,attachments};
}
function printable(data){
 const lines=["BRIGHT COMPREHENSIVE SECONDARY SCHOOL","ADMISSION APPLICATION","School admissions email: brightcompss@gmail.com","","APPLICANT INFORMATION"];
 for(const [key,label] of keys)lines.push(label+": "+(data.fields[key]||"Not provided"));
 lines.push("Applicant / Parent or Guardian electronic signature: "+(data.fields.consent?"Confirmed":"Not confirmed"),"","SUPPORTING DOCUMENTS (attach original copies to your email)");
 for(const a of data.attachments)lines.push(a.label+": "+a.file.name);
 lines.push("","Admission fee: UGX 10,000/=","This form is an application, not confirmation of admission.");
 return lines.join("\r\n");
}
function review(){
 showStatus("adm-form-status","");const data=collect();if(!data)return;
 reviewData=data;requestId=requestId||newRequestId();
 const dl=$("adm-review-data");dl.replaceChildren();
 for(const [key,label] of keys){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=label;dd.textContent=data.fields[key]||"Not provided";dl.append(dt,dd);}
 const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent="Electronic signature";dd.textContent="Confirmed";dl.append(dt,dd);
 const ul=$("adm-review-files");ul.replaceChildren();
 for(const a of data.attachments){const li=document.createElement("li");li.textContent=a.label+": "+a.file.name;ul.append(li);}
 showStatus("adm-review-status","");$("adm-review").hidden=false;$("adm-review").scrollIntoView({behavior:"smooth",block:"start"});
}
$("adm-review-button").addEventListener("click",review);
if(!automatic){$("adm-submit-button").textContent="Prepare application for email";$("adm-submit-help").textContent="Review your completed application to prepare your email to the school.";}
// The site's existing global offline guard blocks generic submit events. The review
// button invokes browser validation without using that guard or sending data.
form.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"&&!["checkbox","file","date"].includes(e.target.type)){e.preventDefault();review();}});
$("adm-edit-button").addEventListener("click",()=>{$("adm-review").hidden=true;reviewData=null;form.scrollIntoView({behavior:"smooth",block:"start"});});
$("adm-clear-button").addEventListener("click",()=>{if(!confirm("Clear the completed application and selected files from this page?"))return;form.reset();validationActive=false;clearValidation();for(const [id,,limit] of docTypes)syncDocument(id,limit);updateAcademic();showStatus("adm-form-status","");$("adm-review").hidden=true;reviewData=null;requestId=null;});
function invalidateReview(){requestId=null;if(!$("adm-review").hidden){$("adm-review").hidden=true;reviewData=null;}}
form.addEventListener("input",invalidateReview);form.addEventListener("change",invalidateReview);
function refreshValidation(){if(validationActive)renderValidation(getIssues(),false);}
form.addEventListener("input",refreshValidation);form.addEventListener("change",refreshValidation);
$("adm-download-completed").addEventListener("click",()=>{
 if(!reviewData)return;const url=URL.createObjectURL(new Blob([printable(reviewData)],{type:"text/plain;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="BRICOSS_Completed_Admission_Application.txt";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function encodeFile(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=()=>reject(new Error("Unable to read a supporting document."));r.onload=()=>resolve(String(r.result).split(",",2)[1]);r.readAsDataURL(file);});}
function postToService(data){
 const transport=document.createElement("form");transport.method="POST";transport.action=endpoint;transport.enctype="application/x-www-form-urlencoded";transport.hidden=true;
 const field=document.createElement("input");field.type="hidden";field.name="payload";field.value=JSON.stringify(data);transport.append(field);document.body.append(transport);
 HTMLFormElement.prototype.submit.call(transport);
}
async function submitApplication(fromReview){
 if(sending)return;
 if(!automatic){review();return;}
 const status=fromReview?"adm-review-status":"adm-form-status";
 showStatus(status,"");
 const fresh=collect();if(!fresh)return;
 if(!fromReview&&!confirm("Submit this application and the selected documents to BRICOSS?"))return;
 requestId=requestId||newRequestId();
 const buttons=[$("adm-submit-button"),$("adm-send-button"),$("adm-review-button"),$("adm-clear-button"),$("adm-edit-button")];
 const active=fromReview?$("adm-send-button"):$("adm-submit-button"),label=active.textContent;
 sending=true;buttons.forEach(b=>b.disabled=true);active.textContent="Preparing documents…";
 try {
  const data={...fresh.fields,requestId,documents:[]};
  for(const a of fresh.attachments)data.documents.push({id:a.id,data:await encodeFile(a.file)});
  active.textContent="Submitting application…";
  postToService(data);
 }catch(e){showStatus(status,e.message||"Unable to prepare your application. Please try again.");sending=false;buttons.forEach(b=>b.disabled=false);active.textContent=label;}
}
$("adm-submit-button").addEventListener("click",()=>submitApplication(false));
$("adm-send-button").addEventListener("click",()=>submitApplication(true));
// The tracking request contains only the reference and registered phone number.
// Send it only after the private tracking service has been deployed.
const tracking=$("adm-tracking-form"),trackButton=$("adm-track-button");
function trackApplication(){
 const reference=tracking.elements.reference,phone=tracking.elements.phone;
 reference.setCustomValidity("");phone.setCustomValidity("");
 const ref=reference.value.trim().toUpperCase(),number=phone.value.trim();
 if(!/^BRICOSS-\d{8}-[A-F0-9]{8,32}$/.test(ref))reference.setCustomValidity("Enter the full BRICOSS application reference.");
 if(!/^[+\d\s()-]+$/.test(number)||number.replace(/\D/g,"").length<7||number.replace(/\D/g,"").length>15)phone.setCustomValidity("Enter the registered telephone number with 7–15 digits.");
 if(!tracking.reportValidity())return;
 if(!automatic||window.BRICOSS_ADMISSIONS_TRACKING_ENABLED!==true){showStatus("adm-track-status","Online tracking is being set up. For now, contact the school office with your application reference.");return;}
 trackButton.disabled=true;trackButton.textContent="Checking application…";
 try{postToService({action:"track",reference:ref,phone:number});}catch(e){showStatus("adm-track-status","Unable to check your application. Please try again later.");trackButton.disabled=false;trackButton.textContent="Track my application";}
}
trackButton.addEventListener("click",trackApplication);
tracking.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();trackApplication();}});
tracking.addEventListener("input",()=>{tracking.elements.reference.setCustomValidity("");tracking.elements.phone.setCustomValidity("");showStatus("adm-track-status","");});
window.addEventListener("pageshow",()=>{sending=false;[$("adm-submit-button"),$("adm-send-button"),$("adm-review-button"),$("adm-clear-button"),$("adm-edit-button"),trackButton].forEach(b=>b.disabled=false);$("adm-submit-button").textContent=automatic?"Submit application":"Prepare application for email";$("adm-send-button").textContent="Submit application to BRICOSS";trackButton.textContent="Track my application";});
})();
