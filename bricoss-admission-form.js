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
let reviewData=null,requestId=null,sending=false,receipt=null;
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
if(!automatic){$("adm-submit-help").textContent="The online service is temporarily unavailable. You may review your application or contact the school office.";$("adm-manual-email").hidden=true;}
// The site's existing global offline guard blocks generic submit events. The review
// button invokes browser validation without using that guard or sending data.
form.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"&&!["checkbox","file","date"].includes(e.target.type)){e.preventDefault();review();}});
$("adm-edit-button").addEventListener("click",()=>{$("adm-review").hidden=true;reviewData=null;form.scrollIntoView({behavior:"smooth",block:"start"});});
$("adm-clear-button").addEventListener("click",()=>{if(!confirm("Clear the completed application and selected files from this page?"))return;form.reset();validationActive=false;clearValidation();for(const [id,,limit] of docTypes)syncDocument(id,limit);updateAcademic();showStatus("adm-form-status","");hideSubmissionFallback();$("adm-review").hidden=true;reviewData=null;requestId=null;});
function invalidateReview(){if(sending)return;hideSubmissionFallback();requestId=null;if(!$("adm-review").hidden){$("adm-review").hidden=true;reviewData=null;}}
form.addEventListener("input",invalidateReview);form.addEventListener("change",invalidateReview);
function refreshValidation(){if(!sending&&validationActive)renderValidation(getIssues(),false);}
form.addEventListener("input",refreshValidation);form.addEventListener("change",refreshValidation);
$("adm-download-completed").addEventListener("click",()=>{
 if(!reviewData)return;const url=URL.createObjectURL(new Blob([printable(reviewData)],{type:"text/plain;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="BRICOSS_Completed_Admission_Application.txt";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function encodeFile(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=()=>reject(new Error("Unable to read a supporting document."));r.onload=()=>resolve(String(r.result).split(",",2)[1]);r.readAsDataURL(file);});}
// Only the public school-owned endpoint is used. A nonce and Google origin check
// authenticate the matching frame response. An old/unavailable service receives
// no private data: a health handshake must succeed before sending the application.
const REF_PATTERN=/^BRICOSS-\d{8}-[A-F0-9]{8,32}$/;
function serviceOrigin(origin){
 return typeof origin==="string"&&/^https:\/\/(?:script\.google\.com|script\.googleusercontent\.com|[a-z0-9-]+-script\.googleusercontent\.com|[a-z0-9-]+\.script\.googleusercontent\.com)$/i.test(origin);
}
function postToService(data,timeoutMs=180000){
 return new Promise((resolve,reject)=>{
  if(!automatic){reject(new Error("The school’s online admissions service is not configured."));return;}
  const nonce=newRequestId(),action=data.action||"submit";
  const frame=document.createElement("iframe");frame.name="bricoss-receive-"+nonce;frame.title="Background admissions service";frame.hidden=true;frame.setAttribute("aria-hidden","true");frame.tabIndex=-1;
  const transport=document.createElement("form");transport.method="POST";transport.action=endpoint;transport.target=frame.name;transport.enctype="application/x-www-form-urlencoded";transport.hidden=true;
  const field=document.createElement("input");field.type="hidden";field.name="payload";field.value=JSON.stringify({...data,action,responseNonce:nonce,protocol:2});transport.append(field);
  let settled=false,timer;
  const cleanup=()=>{clearTimeout(timer);window.removeEventListener("message",receive);transport.remove();frame.remove();};
  const finish=(error,result)=>{if(settled)return;settled=true;cleanup();error?reject(error):resolve(result);};
  function receive(event){
   if(!serviceOrigin(event.origin))return;
   const result=event.data;
   if(!result||typeof result!=="object"||result.type!=="BRICOSS_ADMISSIONS_RESPONSE"||result.protocol!==2||result.nonce!==nonce||result.action!==action||typeof result.ok!=="boolean")return;
   finish(null,result);
  }
  window.addEventListener("message",receive);
  timer=setTimeout(()=>{const error=new Error("The school’s admissions service did not respond in time.");error.code="ADMISSIONS_TIMEOUT";finish(error);},timeoutMs);
  document.body.append(frame,transport);
  try{HTMLFormElement.prototype.submit.call(transport);}catch(error){finish(error);}
 });
}
async function checkService({retry=false}={}){
 // A slow redirect or blocked third-party frame can delay the reply. Health checks
 // contain no applicant information, so retrying once is safe.
 let result;
 try{result=await postToService({action:"health"},retry?35000:25000);}
 catch(error){
  if(!retry||error.code!=="ADMISSIONS_TIMEOUT")throw error;
  result=await postToService({action:"health"},35000);
 }
 if(!result.ok)throw new Error(result.message||"The school’s admissions service is not ready.");
 return result;
}
function fallbackButton(fromReview){return $(fromReview?"adm-review-fallback":"adm-form-fallback");}
function hideSubmissionFallback(){for(const id of ["adm-form-fallback","adm-review-fallback"])$(id).hidden=true;}
async function prepareApplication(fresh){
 const data={...fresh.fields,action:"submit",requestId:referral?.requestId||requestId,documents:[]};
 if(referral)data.referralTicket=referral.ticket;
 for(const a of fresh.attachments)data.documents.push({id:a.id,data:await encodeFile(a.file)});
 return data;
}
function lockForm(buttons){
 const saved=new Map();
 for(const el of [...form.elements,...buttons])if(!saved.has(el)){saved.set(el,el.disabled);el.disabled=true;}
 return ()=>{for(const [el,disabled] of saved)el.disabled=disabled;};
}
function displayReceipt(result,fields){
 if(!result.ok||!REF_PATTERN.test(String(result.reference||"")))throw new Error("The service did not return a valid application receipt. Please contact the school office before submitting again.");
 receipt={reference:result.reference,phone:fields.phone};
 trackStatus("",null);
 $("adm-receipt-reference").textContent=receipt.reference;
 $("adm-receipt-phone").textContent=receipt.phone;
 $("adm-receipt-status").textContent=result.status&&result.status!=="Received"?result.status:"Received — awaiting review";
 // Minimize retention of personal details in the browser once the receipt exists.
 form.reset();validationActive=false;clearValidation();
 for(const [id,,limit] of docTypes)syncDocument(id,limit);
 reviewData=null;requestId=null;hideSubmissionFallback();
 form.hidden=true;$("adm-review").hidden=true;$("adm-office-use").hidden=true;
 $("application-title").hidden=true;$("adm-application-intro").hidden=true;
 $("application-form").setAttribute("aria-labelledby","adm-receipt-title");
 $("adm-receipt").hidden=false;
 $("adm-receipt").scrollIntoView({behavior:"smooth",block:"start"});
 $("adm-receipt").focus({preventScroll:true});
 if(referralRequired){$("adm-choir-banner").hidden=true;try{sessionStorage.removeItem("bricoss-choir-prefill");}catch(_){}
  if(/^[a-f0-9]{64}$/.test(result.returnToken||"")){
   const url="https://springsoh.github.io/join-choir.html#sohReturn="+result.returnToken;
   const panel=$("adm-choir-return");panel.hidden=false;$("adm-choir-continue").href=url;
   let remaining=10;const tick=()=>{$("adm-choir-countdown").textContent="Returning to your choir application in "+remaining+" seconds. Save your reference first.";};tick();
   const timer=setInterval(()=>{remaining--;if(remaining<=0){clearInterval(timer);location.assign(url);}else tick();},1000);
   $("adm-choir-stay").onclick=()=>{clearInterval(timer);$("adm-choir-countdown").textContent="Automatic return paused. Continue whenever you are ready.";};
  }else{$("adm-choir-return").hidden=false;$("adm-choir-countdown").textContent="Return to the choir application and use your school reference and phone number to resume.";}
 }
}
$("adm-receipt-copy").addEventListener("click",async()=>{
 if(!receipt)return;
 try{await navigator.clipboard.writeText(receipt.reference);showStatus("adm-copy-status","Application reference copied.");}
 catch(_){showStatus("adm-copy-status","Please select and copy the application reference shown above.");}
});
$("adm-receipt-track").addEventListener("click",()=>{
 if(!receipt)return;
 trackStatus("",null);
 $("adm-tracking-section").open=true;tracking.elements.reference.value=receipt.reference;tracking.elements.phone.value=receipt.phone;
 $("adm-tracking-section").scrollIntoView({behavior:"smooth",block:"start"});
 tracking.elements.reference.focus({preventScroll:true});
});
async function submitApplication(fromReview){
 if(sending||receipt)return;
 if(referralRequired&&!referral){showStatus("adm-form-status","Please complete the secure choir transfer before submitting.");return;}
 const status=fromReview?"adm-review-status":"adm-form-status";
 showStatus(status,"");hideSubmissionFallback();
 const fresh=collect();if(!fresh)return;
 if(!automatic){showStatus(status,"Online submission is temporarily unavailable. Your completed form is still here. Please contact the school office.");return;}
 if(!fromReview&&!confirm("Submit this application and the selected documents to BRICOSS?"))return;
 requestId=requestId||newRequestId();
 const buttons=[$("adm-submit-button"),$("adm-send-button"),$("adm-review-button"),$("adm-clear-button"),$("adm-edit-button"),$("adm-form-fallback"),$("adm-review-fallback")];
 const active=fromReview?$("adm-send-button"):$("adm-submit-button"),label=active.textContent;
 sending=true;const unlock=lockForm(buttons);active.textContent="Submitting admission…";
 let sent=false;
 try {
  await checkService({retry:true});
  const data=await prepareApplication(fresh);
  sent=true;
  const result=await postToService(data);
  if(!result.ok){showStatus(status,result.message||"Application not confirmed. Please contact the school office.");return;}
  displayReceipt(result,fresh.fields);
 }catch(e){
  if(sent)showStatus(status,"We could not verify whether your application reached the school. Your form is intact. Try again without changing the information, or contact the school office. Do not create a second application if you already received a reference.");
  else if(e.code==="ADMISSIONS_TIMEOUT"){
   showStatus(status,"Your application has not been sent. The admissions service did not respond in time. Your information and documents are still here. Retry, or choose the secure new-tab submission below if your browser is blocking the connection.");
   fallbackButton(fromReview).hidden=referralRequired;
  }else showStatus(status,"The application has not been sent. "+(e.message||"Unable to prepare the application.")+" Your completed form is still here; please try again.");
 }finally{sending=false;unlock();active.textContent=label;if(receipt){for(const [id,,limit] of docTypes)syncDocument(id,limit);}}
}
// Explicit secondary path: normal submissions remain on this page. If the response
// cannot be returned in an embedded frame, a top-level Google-owned service page
// can show the server-generated receipt. It uses the same request ID and recipient.
async function submitInNewTab(fromReview){
 if(sending||receipt||!automatic)return;
 if(referralRequired){showStatus(fromReview?"adm-review-status":"adm-form-status","For choir referrals, use the normal submission so we can return you to the choir application. Please try again.");return;}
 const status=fromReview?"adm-review-status":"adm-form-status";
 const fresh=collect();if(!fresh)return;
 if(!confirm("Submit this application and the selected documents to BRICOSS in a secure new tab? Keep this form open until you receive a reference."))return;
 requestId=requestId||newRequestId();
 const target="bricoss-admission-"+newRequestId();
 const popup=window.open("about:blank",target);
 if(!popup){showStatus(status,"Your browser blocked the new tab. Allow pop-ups for this site or try the normal submission again. Nothing was sent.");return;}
 try{popup.document.title="Submitting admission…";popup.document.body.textContent="Preparing your BRICOSS admission. Please keep this tab open.";}catch(_){}
 const active=fallbackButton(fromReview),label=active.textContent;
 const buttons=[$("adm-submit-button"),$("adm-send-button"),$("adm-review-button"),$("adm-clear-button"),$("adm-edit-button"),$("adm-form-fallback"),$("adm-review-fallback")];
 sending=true;const unlock=lockForm(buttons);active.textContent="Submitting admission…";
 let submitted=false,transport=null;
 try{
  const data=await prepareApplication(fresh);
  if(popup.closed)throw new Error("The secure submission tab was closed.");
  transport=document.createElement("form");transport.method="POST";transport.action=endpoint;transport.target=target;transport.enctype="application/x-www-form-urlencoded";transport.hidden=true;
  const field=document.createElement("input");field.type="hidden";field.name="payload";field.value=JSON.stringify(data);transport.append(field);document.body.append(transport);
  HTMLFormElement.prototype.submit.call(transport);submitted=true;
  showStatus(status,"Check the new admissions tab for the official result and application reference. Keep this form open until confirmed. Do not create another application if you receive a reference.");
 }catch(e){if(!submitted){try{popup.close();}catch(_){}showStatus(status,"Your application has not been sent. "+(e.message||"Please try again.")+" Your completed form is still here.");}else showStatus(status,"Check the new admissions tab for the result before trying again.");}
 finally{transport?.remove();sending=false;unlock();active.textContent=label;}
}
$("adm-form-fallback").addEventListener("click",()=>submitInNewTab(false));
$("adm-review-fallback").addEventListener("click",()=>submitInNewTab(true));
$("adm-submit-button").addEventListener("click",()=>submitApplication(false));
$("adm-send-button").addEventListener("click",()=>submitApplication(true));
const tracking=$("adm-tracking-form"),trackButton=$("adm-track-button");
function trackStatus(message,ok){
 clearTrackReport();
 showStatus("adm-track-status",message);
 $("adm-track-status").classList.toggle("adm-track-confirmed",ok===true);
 $("adm-track-status").classList.toggle("adm-track-failed",ok===false);
}
const TRACK_REPORTS={
 "Received":{title:"Application received",badge:"Received — awaiting review",tone:"amber",icon:"✓",stage:0,message:"Thank you for applying to Bright Comprehensive Secondary School. Your application and supporting documents have been received and are awaiting review by the Admissions Office.\n\nPlease check your application status regularly for further updates."},
 "Under review":{title:"Application under review",badge:"Under review",tone:"blue",icon:"…",stage:1,message:"The Admissions Office is reviewing your application and supporting documents. Please allow the school time to complete the review.\n\nCheck your application status regularly for further updates."},
 "More information required":{title:"Additional information required",badge:"Additional information required",tone:"orange",icon:"!",stage:1,message:"The Admissions Office requires further information or supporting documents to continue processing your application.\n\nPlease contact the school office with your application reference number for guidance on what is required."},
 "Admission offered":{title:"Admission offered",badge:"Admission offered",tone:"green",icon:"✓",stage:2,message:"Congratulations! The Admissions Office has recorded an offer of admission.\n\nPlease contact the school office with your application reference number to obtain official admission instructions and confirm the next steps."},
 "Not approved":{title:"Application unsuccessful",badge:"Application unsuccessful",tone:"red",icon:"×",stage:2,message:"Thank you for your interest in Bright Comprehensive Secondary School. The Admissions Office has reviewed your application and it has not been approved.\n\nIf you require further information, please contact the school office and quote your application reference number."},
 "Status being processed":{title:"Application status being processed",badge:"Status being processed",tone:"neutral",icon:"…",stage:0,message:"Your application record has been verified, but its current status is being processed. Please check again later or contact the Admissions Office with your application reference number."}
};
function reportDate(reference){
 const match=/^BRICOSS-(\d{4})(\d{2})(\d{2})-/.exec(reference);
 if(!match)return "Not available";
 const iso=match[1]+"-"+match[2]+"-"+match[3],date=new Date(iso+"T00:00:00Z");
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==iso)return "Not available";
 return new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(date);
}
function clearTrackReport(){
 const report=$("adm-track-report");
 report.hidden=true;
 for(const id of ["adm-track-report-ref","adm-track-report-date","adm-track-report-badge","adm-track-report-title","adm-track-report-message","adm-track-report-icon"])$(id).textContent="";
 for(const step of report.querySelectorAll("[data-stage]")){
  step.classList.remove("is-current","is-complete");step.removeAttribute("aria-current");
  step.querySelector(".adm-track-step-icon").textContent="";
  step.querySelector(".adm-track-step-state").textContent="";
 }
 report.removeAttribute("data-tone");
}
function displayTrackReport(result){
 // Never use unverified or client-entered status, reference or personal information.
 if(!result||result.ok!==true||!REF_PATTERN.test(String(result.reference||"")))return;
 const settings=Object.prototype.hasOwnProperty.call(TRACK_REPORTS,result.status)?TRACK_REPORTS[result.status]:TRACK_REPORTS["Status being processed"];
 const report=$("adm-track-report");
 report.dataset.tone=settings.tone;
 $("adm-track-report-title").textContent=settings.title;
 $("adm-track-report-icon").textContent=settings.icon;
 $("adm-track-report-ref").textContent=result.reference;
 $("adm-track-report-date").textContent=reportDate(result.reference);
 $("adm-track-report-badge").textContent=settings.badge;
 $("adm-track-report-message").textContent=settings.message;
 const unknown=settings===TRACK_REPORTS["Status being processed"];
 for(const step of report.querySelectorAll("[data-stage]")){
  const stage=Number(step.dataset.stage);
  const current=!unknown&&stage===settings.stage;
  const complete=stage<settings.stage||(stage===0&&settings.stage===0);
  step.classList.toggle("is-complete",complete);
  step.classList.toggle("is-current",current);
  if(current)step.setAttribute("aria-current","step");else step.removeAttribute("aria-current");
  step.querySelector(".adm-track-step-icon").textContent=complete?"✓":current?"●":String(stage+1);
  step.querySelector(".adm-track-step-state").textContent=unknown?(stage===0?"Received":"Not confirmed"):current?(stage===0?"Awaiting review":stage===1?(settings.tone==="orange"?"Action required":"In progress"):"Decision recorded"):complete?"Completed":"Pending";
 }
 showStatus("adm-track-status","");
 report.hidden=false;
 try{report.focus({preventScroll:true});}catch(_){report.focus();}
 report.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
}
async function trackApplication(){
 if(trackButton.disabled)return;
 const reference=tracking.elements.reference,phone=tracking.elements.phone;
 reference.setCustomValidity("");phone.setCustomValidity("");
 const ref=reference.value.trim().toUpperCase(),number=phone.value.trim();
 if(!REF_PATTERN.test(ref))reference.setCustomValidity("Enter the full BRICOSS application reference.");
 if(!/^[+\d\s()-]+$/.test(number)||number.replace(/\D/g,"").length<7||number.replace(/\D/g,"").length>15)phone.setCustomValidity("Enter the registered telephone number with 7–15 digits.");
 if(!tracking.reportValidity()){clearTrackReport();return;}
 if(!automatic){trackStatus("Online tracking is temporarily unavailable. Contact the school office.",false);return;}
 trackButton.disabled=true;reference.disabled=true;phone.disabled=true;trackButton.textContent="Checking application…";trackStatus("",null);
 try{
  await checkService();
  const result=await postToService({action:"track",reference:ref,phone:number},25000);
  if(result.ok&&result.reference===ref&&typeof result.status==="string"){
   displayTrackReport(result);
  }else trackStatus(result.message||"Application status could not be verified.",false);
 }catch(_){trackStatus("The school’s tracking service could not be reached. Please try again later. Your application reference is unchanged.",false);}
 finally{trackButton.disabled=false;reference.disabled=false;phone.disabled=false;trackButton.textContent="Track my application";}
}
trackButton.addEventListener("click",trackApplication);
tracking.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();trackApplication();}});
tracking.addEventListener("input",()=>{tracking.elements.reference.setCustomValidity("");tracking.elements.phone.setCustomValidity("");trackStatus("",null);});
const referralRequired=new URLSearchParams(location.search).get("from")==="soh";
let referral=null;
async function receiveChoirReferral(){
 if(!referralRequired)return;
 const banner=$("adm-choir-banner");banner.hidden=false;
 const buttons=[$("adm-submit-button"),$("adm-review-button")];buttons.forEach(b=>b.disabled=true);
 const token=new URLSearchParams(location.hash.slice(1)).get("soh");
 try{
  let r=null;
  if(token&&/^[a-f0-9]{64}$/.test(token)){
   const health=await checkService({retry:true});
   if(health.integrationVersion!=="3")throw new Error("The referral service is not yet active.");
   r=await postToService({action:"handoffRedeem",token},35000);
  }else{
   try{r=JSON.parse(sessionStorage.getItem("bricoss-choir-prefill")||"null");}catch(_){}
  }
  if(!r||!r.ok||!r.prefill||!r.ticket||!r.requestId)throw new Error(r?.message||"The transfer could not be verified.");
  if(!token&&(!r.savedAt||Date.now()-r.savedAt>7200000))throw new Error("The saved transfer has expired.");
  referral=r;try{sessionStorage.setItem("bricoss-choir-prefill",JSON.stringify({...r,savedAt:Date.now()}));}catch(_){}
  if(token)history.replaceState(null,"",location.pathname+location.search);
  for(const [key] of keys){if(Object.prototype.hasOwnProperty.call(r.prefill,key)&&form.elements[key])form.elements[key].value=r.prefill[key];}
  verifyPhones();updateAcademic();banner.querySelector("p").textContent="Your basic details have been transferred from Spring of Hope Choir BRICOSS. Please check them, choose the class you are applying for, upload the required documents, and sign the declaration.";
  buttons.forEach(b=>b.disabled=false);
 }catch(error){banner.querySelector("p").textContent=error.message+" Return to the choir application or reload this page to retry. No admission has been submitted.";}
}
receiveChoirReferral();
})();

