(()=>{'use strict';
const feature=document.querySelector('.drama-cinema #dc-feature');
const target=feature?.querySelector('.dc-feature-picture');
if(!target)return;
const poster='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT03SzMsU6d-ajPnhHS27ttrFPPpzshzEiHTwfCwcdn&s';
target.style.backgroundImage=`linear-gradient(90deg,rgba(9,16,25,.9),rgba(9,16,25,.63) 38%,rgba(9,16,25,.07)),url("${poster}")`;
target.style.backgroundSize='cover';target.style.backgroundRepeat='no-repeat';target.style.backgroundPosition='right center';
})();
