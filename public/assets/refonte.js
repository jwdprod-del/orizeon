'use strict';
(()=>{
let dialog=document.getElementById('catalogue-dialog'), form=dialog?.querySelector('form'), widget=null, token='', loading=null, opener=null, captchaReady=false;
const status=form?.querySelector('.status'), submit=form?.querySelector('button[type="submit"]');
async function setup(){
 if(loading)return loading;
 loading=(async()=>{
  try{
   const r=await fetch('/api/catalogue',{cache:'no-store'});const conf=await r.json();
   if(!r.ok||!conf.enabled) throw Error('Le téléchargement automatique est en cours de configuration. Demandez le PDF par e-mail ou consultez les programmes en ligne.');
   await new Promise((resolve,reject)=>{if(window.turnstile){resolve();return;}const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=resolve;script.onerror=reject;document.head.appendChild(script)});
   widget=window.turnstile.render('#catalogue-captcha',{sitekey:conf.siteKey,action:'catalogue',callback:t=>{token=t;captchaReady=true;submit.disabled=false;status.textContent=''},'expired-callback':()=>{token='';captchaReady=false;submit.disabled=true},'error-callback':()=>{token='';captchaReady=false;submit.disabled=true;status.textContent='La vérification anti-robot a échoué. Réessayez ou contactez-nous.'}});
  }catch(e){status.textContent=e.message||'Le catalogue automatique est momentanément indisponible.';loading=null;}
 })();return loading;
}
document.querySelectorAll('[data-catalogue]').forEach(b=>b.addEventListener('click',()=>{opener=b;dialog.showModal();setup();}));
dialog?.querySelector('.close-dialog')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog?.addEventListener('close',()=>opener?.focus());
form?.addEventListener('submit',async e=>{
 e.preventDefault();if(!captchaReady||!token)return;
 submit.disabled=true;status.textContent='Validation de votre demande…';
 try{
  const body=Object.fromEntries(new FormData(form));body.captcha=token;
  const r=await fetch('/api/catalogue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok){const result=await r.json();throw Error(result.message||'La demande n’a pas abouti.')}
  if(!(r.headers.get('content-type')||'').includes('application/pdf'))throw Error('Le PDF n’a pas été reçu.');
  const url=URL.createObjectURL(await r.blob()),a=document.createElement('a');a.href=url;a.download='ORIZEON_Catalogue_2027.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  status.textContent='Votre demande a bien été reçue. Le catalogue est prêt ; vérifiez vos téléchargements.';form.reset();
 }catch(e){status.textContent=e.message||'Le téléchargement a échoué. Réessayez.';}
 finally{token='';captchaReady=false;submit.disabled=true;if(widget!==null)window.turnstile.reset(widget)}
});
document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
document.querySelectorAll('.nav-group details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.nav-group details').forEach(other=>{if(other!==d)other.open=false})}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.nav-group details[open]').forEach(d=>d.open=false)});
const resultLink=(url,label)=>{const a=document.createElement('a');a.className='btn secondary';a.href=url;a.textContent=label;return a};
document.querySelectorAll('[data-test]').forEach(f=>{
 const result=f.parentElement.querySelector('.test-result');
 f.addEventListener('submit',e=>{
  e.preventDefault();const inputs=[...f.querySelectorAll('input:checked')];if(inputs.length!==12)return;
  const scores={};inputs.forEach(i=>{const k=i.dataset.dimension;scores[k]??={s:0,n:0};scores[k].s+=Number(i.value);scores[k].n++});
  const score=k=>scores[k]?scores[k].s/scores[k].n:0;
  let title='',desc='',links=[];
  if(f.dataset.test==='formateur'){
   if(score('experience')>=2){title='Vous avez déjà une pratique à faire évoluer';desc='Approfondir la pédagogie et la posture peut vous aider à ajuster vos méthodes. Identifiez une difficulté observable et testez une solution.';links=[['/formations/perfectionnement-formateur/','Perfectionner mes pratiques'],['/formations/remediation-pedagogique/','Reprise ciblée']];}
   else if(score('transmission')<1.5){title='Explorer avant de vous engager';desc='Vos réponses suggèrent de clarifier vos envies de transmission. Ce résultat ne mesure pas votre aptitude.';links=[['/formations/decouverte-formateur/','Découvrir le métier'],['/outils/test-reconversion/','Explorer ma reconversion']];}
   else if(score('pedagogie')<1.7){title='Transformer votre expertise en apprentissages';desc='Vous semblez motivé par la transmission. Un parcours progressif vous permettra d’acquérir des méthodes de conception et d’animation.';links=[['/formations/formateur-occasionnel/','Transmettre son expertise'],['/formations/formateur-presentiel-distanciel/','Concevoir et animer']];}
   else{title='Construire une pratique complète';desc='Vos réponses indiquent un intérêt pour la transmission et des premiers repères. Approfondissez la conception, l’évaluation et la posture.';links=[['/formations/parcours-complet-formateur/','Développer mon expertise'],['/formations/formateur-presentiel-distanciel/','Concevoir et animer']];}
  }else{
   const labels={transmettre:['Transmission et pédagogie','Tutorat, formation interne, animation ou accompagnement métier.'],technique:['Expertise et résolution de problèmes','Métiers techniques, maintenance, numérique ou expertise ; explorer les prérequis.'],organisation:['Organisation et coordination','Gestion de projet, coordination d’activité, organisation et qualité.'],relation:['Relation et accompagnement','Accompagnement, relation client, insertion ou coordination humaine ; vérifier les qualifications.']};
   const ranks=Object.keys(labels).sort((a,b)=>score(b)-score(a));title='Vos pistes à explorer';
   desc=ranks.slice(0,2).map(k=>labels[k].join(' : ')).join(' • ')+'. '+(score('ressources')<1.5?'Commencez par recenser vos expériences et vos contraintes.':'Vérifiez les pistes par des entretiens métiers et une première expérimentation.');
   links=[['/bilan-de-competences/','Comprendre le bilan de compétences'],['/contact/?type=bilan','Échanger avec Martine']];
   if(ranks[0]==='transmettre')links.unshift(['/outils/test-formateur/','Faire le test formateur']);
  }
  result.replaceChildren();let h=document.createElement('h2');h.textContent=title;let p=document.createElement('p');p.textContent=desc;let notice=document.createElement('p');notice.className='small muted';notice.textContent='Auto-positionnement indicatif, non validé psychométriquement. Il ne prédit pas votre réussite et ne remplace ni un entretien ni un bilan de compétences.';let box=document.createElement('div');box.className='actions spaced';links.forEach(l=>box.append(resultLink(...l)));result.append(h,p,notice,box);result.hidden=false;result.focus();
 });
 f.addEventListener('reset',()=>{result.hidden=true;result.replaceChildren()});
});
})();
