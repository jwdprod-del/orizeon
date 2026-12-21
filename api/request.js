const config=require('../config.json');
module.exports=async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const fail=(status,message)=>res.status(status).json({message});
  if(req.method!=='POST')return fail(405,'Méthode non autorisée.');
  if(!config.published)return fail(503,'Les demandes ne sont pas encore ouvertes.');
  const origin=req.headers.origin;
  const allowed=[config.domain,process.env.VERCEL_URL?'https://'+process.env.VERCEL_URL:''].filter(Boolean);
  if(origin&&!allowed.includes(origin))return fail(403,'Origine non autorisée.');
  const {SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,RESEND_API_KEY,CONTACT_FROM,CONTACT_TO}=process.env;
  if(!SUPABASE_URL||!SUPABASE_SERVICE_ROLE_KEY||!RESEND_API_KEY||!CONTACT_FROM||!CONTACT_TO)return fail(503,'Le service de réception est en cours de configuration. Réessayez plus tard.');
  try{
    const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
    if(JSON.stringify(b).length>12000)return fail(413,'Message trop long.');
    if(b.website)return fail(400,'Demande non valide.');
    const str=(k,n)=>typeof b[k]==='string'?b[k].trim().slice(0,n):'';
    const requestId=str('requestId',100),kind=str('kind',30),email=str('email',254),first=str('firstName',80),last=str('lastName',80),profile=str('profile',100),course=str('course',100),session=str('session',100);
    if(!/^[a-zA-Z0-9-]{12,100}$/.test(requestId)||!['contact','reservation'].includes(kind)||!first||!last||!['Organisme de formation','Entreprise','Formateur indépendant','Particulier'].includes(profile)||!/^\S+@\S+\.\S+$/.test(email)||b.privacy!=='yes')return fail(400,'Vérifiez les champs obligatoires.');
    if(course&&!config.courses.some(c=>c.slug===course))return fail(400,'Formation non valide.');
    if(kind==='reservation'){
      if(b.conditions!=='yes'||!session)return fail(400,'Choisissez une session et validez les conditions.');
      if(session!=='other'&&!config.sessions.some(s=>s.id===session&&(!course||course===s.course)&&s.date>=new Date().toISOString().slice(0,10)))return fail(400,'La session n’est plus disponible.');
    }
    const row={request_id:requestId,kind,first_name:first,last_name:last,email,phone:str('phone',40),profile,organization:str('organization',150),course,session:kind==='reservation'?session:'',topic:str('topic',100),message:str('message',2000),accepted_privacy:true,accepted_conditions:kind==='reservation'};
    const url=SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/orizeon_requests';
    const headers={apikey:SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+SUPABASE_SERVICE_ROLE_KEY,'Content-Type':'application/json'};
    const previous=await fetch(url+'?select=request_id,notification_status,email&request_id=eq.'+encodeURIComponent(requestId),{headers});
    if(!previous.ok)return fail(503,'Le service de réception est temporairement indisponible.');
    const records=await previous.json();
    if(records.length&&records[0].email!==email)return fail(409,'Référence de demande non valide.');
    if(!records.length){
      const recent=await fetch(url+'?select=request_id&email=eq.'+encodeURIComponent(email)+'&created_at=gte.'+encodeURIComponent(new Date(Date.now()-600000).toISOString())+'&limit=5',{headers});
      if(!recent.ok)return fail(503,'Le service de réception est temporairement indisponible.');
      if((await recent.json()).length>=5)return fail(429,'Trop de demandes récentes. Réessayez dans quelques minutes.');
      const saved=await fetch(url,{method:'POST',headers:{...headers,Prefer:'return=minimal'},body:JSON.stringify(row)});
      if(!saved.ok)return fail(503,'La demande n’a pas pu être enregistrée. Réessayez.');
    }
    let notified=records[0]?.notification_status==='sent';
    if(!notified){
      try{
        const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'orizeon-'+requestId},body:JSON.stringify({from:CONTACT_FROM,to:[CONTACT_TO],reply_to:email,subject:'ORIZEON — '+(kind==='reservation'?'Préinscription':'Contact'),text:Object.entries(row).map(([k,v])=>k+': '+v).join('\n')})});
        notified=mail.ok;
        if(notified)await fetch(url+'?request_id=eq.'+encodeURIComponent(requestId),{method:'PATCH',headers,body:JSON.stringify({notification_status:'sent'})});
      }catch{}
    }
    return res.status(200).json({message:'Votre demande a été enregistrée. Elle sera étudiée par ORIZEON ; il ne s’agit pas d’une réservation définitive.',notificationSent:notified});
  }catch{return fail(503,'L’envoi est momentanément indisponible. Réessayez plus tard.');}
}
