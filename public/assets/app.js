'use strict';
const menu=document.querySelector('.menu'),nav=document.querySelector('.navlinks');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
const params=new URLSearchParams(location.search);
for(const [key,name] of [['formation','course'],['session','session'],['type','topic']]){
 const el=document.querySelector('select[name="'+name+'"]');if(el&&[...el.options].some(o=>o.value===params.get(key)))el.value=params.get(key);
}
const fmt=document.getElementById('format-filter'),course=document.getElementById('course-filter');
function filter(){let count=0;document.querySelectorAll('.session').forEach(el=>{const show=(!fmt.value||el.dataset.format.toLowerCase().includes(fmt.value.toLowerCase()))&&(!course.value||el.dataset.course===course.value);el.hidden=!show;el.style.display=show?'':'none';if(show)count++;});document.getElementById('no-sessions').hidden=count!==0;}
if(fmt&&course){if([...course.options].some(o=>o.value===params.get('formation')))course.value=params.get('formation');fmt.addEventListener('change',filter);course.addEventListener('change',filter);filter();}
document.querySelectorAll('form[data-request]').forEach(form=>{
 const status=form.querySelector('.status'),submit=form.querySelector('button[type=submit]');
 let id=crypto.randomUUID?.()||String(Date.now())+'-'+String(Math.random()).slice(2);
 form.addEventListener('submit',async e=>{e.preventDefault();if(submit.disabled)return;
 if(form.dataset.email){
  const fd=new FormData(form),chosen=(name)=>{const el=form.elements.namedItem(name);return el?.selectedOptions?.[0]?.textContent?.trim()||String(fd.get(name)||'');};
  const subject=form.dataset.request==='reservation'?'ORIZEON - Demande de préinscription':'ORIZEON - Demande de renseignements';
  const lines=['Bonjour,','', 'Je souhaite vous contacter au sujet de mon projet de formation.', '', 'Prénom : '+fd.get('firstName'),'Nom : '+fd.get('lastName'),'E-mail : '+fd.get('email'),'Téléphone : '+(fd.get('phone')||''),'Profil : '+chosen('profile'),'Organisation : '+(fd.get('organization')||''),'Formation : '+chosen('course')];
  if(form.dataset.request==='reservation')lines.push('Session : '+chosen('session'));else lines.push('Objet : '+chosen('topic'));
  lines.push('', 'Message : '+(fd.get('message')||''),'','J’ai pris connaissance des informations de confidentialité et, le cas échéant, des conditions de préinscription.','Cordialement');
  const url='mailto:'+form.dataset.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
  status.textContent='Votre message est préparé. Vérifiez votre messagerie et cliquez sur Envoyer. Si elle ne s’ouvre pas, écrivez directement à '+form.dataset.email+'.';
  location.href=url;return;
 }
 submit.disabled=true;status.textContent='Envoi en cours…';try{
 const body=Object.fromEntries(new FormData(form));body.requestId=id;
 const response=await fetch('/api/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const result=await response.json();if(!response.ok)throw Error(result.message||'La demande n’a pas pu être envoyée.');
 status.textContent=result.message;form.reset();id=crypto.randomUUID?.()||String(Date.now())+'-'+String(Math.random()).slice(2);
 }catch(err){status.textContent=err.message||'La demande n’a pas pu être envoyée. Réessayez.';}finally{submit.disabled=false;}});
});
