const {readFileSync}=require('node:fs');
const {join}=require('node:path');
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');const fail=(code,message)=>res.status(code).json({message});
 const {TURNSTILE_SITE_KEY,TURNSTILE_SECRET_KEY,RESEND_API_KEY,CONTACT_FROM,CONTACT_TO,CATALOGUE_ENABLED}=process.env;
 const enabled=CATALOGUE_ENABLED==='true'&&!!(TURNSTILE_SITE_KEY&&TURNSTILE_SECRET_KEY&&RESEND_API_KEY&&CONTACT_FROM&&CONTACT_TO);
 if(req.method==='GET')return res.status(200).json({enabled,siteKey:enabled?TURNSTILE_SITE_KEY:null});
 if(req.method!=='POST')return fail(405,'Méthode non autorisée.');
 if(!enabled)return fail(503,'Le téléchargement automatique n’est pas encore ouvert. Demandez le catalogue par e-mail.');
 const domain='https://orizeon.fr',origin=req.headers.origin;
 const allowed=[domain,'https://www.orizeon.fr',process.env.VERCEL_URL?'https://'+process.env.VERCEL_URL:''].filter(Boolean);
 if(!origin||!allowed.includes(origin))return fail(403,'Origine non autorisée.');
 try{
  const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
  if(JSON.stringify(b).length>6000||b.website)return fail(400,'Demande non valide.');
  const str=(k,n)=>typeof b[k]==='string'?b[k].trim().slice(0,n):'';
  const email=str('email',254),first=str('firstName',80),last=str('lastName',80),profile=str('profile',80),department=str('department',3),phone=str('phone',25);
  if(!first||!last||!/^\S+@\S+\.\S+$/.test(email)||!['Salarié','Indépendant','Entreprise / organisme','Demandeur d’emploi','Autre'].includes(profile)||b.privacy!=='yes'||(department&&!/^(?:\d{2,3}|2[AB])$/i.test(department)))return fail(400,'Vérifiez les champs obligatoires et le département.');
  const token=str('captcha',3000);if(!token)return fail(400,'La vérification anti-robot est requise.');
  const verification=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:TURNSTILE_SECRET_KEY,response:token})});
  const v=await verification.json();
  if(!v.success||v.action!=='catalogue'||!allowed.some(x=>new URL(x).hostname===v.hostname))return fail(400,'La vérification anti-robot a échoué.');
  const pdf=Buffer.from(readFileSync(join(process.cwd(),'api','catalogue-data.b64'),'utf8').trim(),'base64');
  if(pdf.subarray(0,4).toString()!=='%PDF')return fail(503,'Le catalogue est momentanément indisponible.');
  const msg=['Demande de téléchargement du catalogue ORIZEON 2027','Prénom : '+first,'Nom : '+last,'Profil : '+profile,'Email : '+email,'Département : '+department,'Téléphone : '+phone,'Accord prospection email : '+(b.marketing==='yes'?'oui':'non'),'Date : '+new Date().toISOString(),'Politique confidentialité : prise de connaissance'].join('\n');
  const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:CONTACT_FROM,to:[CONTACT_TO],reply_to:email,subject:'ORIZEON – demande de catalogue',text:msg})});
  if(!mail.ok)return fail(503,'La demande n’a pas pu être réceptionnée. Réessayez ou contactez-nous.');
  res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition','attachment; filename="ORIZEON_Catalogue_2027.pdf"');return res.status(200).send(pdf);
 }catch{return fail(503,'Le téléchargement est momentanément indisponible. Réessayez ou contactez-nous.')}
}
