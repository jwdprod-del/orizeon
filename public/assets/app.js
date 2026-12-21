'use strict';

// Vercel Web Analytics (HTML statique) : choix facultatif et révocable.
(function(){
 const key='orizeon.analyticsConsent.v1',maxAge=180*24*60*60*1000;
 let choice=null,loaded=false;
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved&&['yes','no'].includes(saved.value)&&Number.isFinite(saved.date)&&saved.date<=Date.now()&&Date.now()-saved.date<maxAge)choice=saved.value;
 }catch{}
 function start(){
  if(loaded||choice!=='yes')return;
  loaded=true;
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
  window.va('beforeSend',function(event){
   if(choice!=='yes')return null;
   try{const url=new URL(event.url);url.search='';url.hash='';return {...event,url:url.toString()};}catch{return null;}
  });
  const script=document.createElement('script');
  script.defer=true;script.src='/_vercel/insights/script.js';
  document.head.appendChild(script);
 }
 const panel=document.createElement('section');
 panel.className='analytics-choice';panel.hidden=true;
 panel.setAttribute('aria-label','Préférences de mesure d’audience');
 panel.innerHTML='<div><strong>Mesure d’audience facultative</strong><p>Avec votre accord, Vercel Web Analytics nous aide à améliorer ORIZEON sans cookies publicitaires. <a href="/cookies/">En savoir plus</a>.</p></div><div class="analytics-actions"><button type="button" data-choice="yes">Accepter</button><button type="button" data-choice="no">Refuser</button></div>';
 document.body.appendChild(panel);
 const settings=document.createElement('button');
 settings.type='button';settings.className='analytics-settings';settings.textContent='Préférences de confidentialité';
 const footer=document.querySelector('.footer .wrap > div:last-child');
 (footer||document.body).appendChild(settings);
 function open(){panel.hidden=false;panel.querySelector('button').focus();}
 settings.addEventListener('click',open);
 document.querySelectorAll('[data-analytics-settings]').forEach(button=>button.addEventListener('click',open));
 panel.querySelectorAll('button[data-choice]').forEach(button=>button.addEventListener('click',()=>{
  choice=button.dataset.choice;
  try{localStorage.setItem(key,JSON.stringify({value:choice,date:Date.now()}));}catch{}
  panel.hidden=true;settings.focus();
  if(choice==='yes')start();else if(loaded)location.reload();
 }));
 if(choice==='yes')start();else if(choice===null)panel.hidden=false;
 window.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  // Synchroniser le retrait dans les autres onglets.
  if(loaded){choice=null;location.reload();}
 });
})();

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
