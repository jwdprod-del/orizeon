'use strict';
(()=>{
const root=document.querySelector('[data-career-quiz]');if(!root)return;
const dimensions={relation:'Relations et service',persuasion:'Négociation et influence',leadership:'Responsabilité et coordination',analysis:'Analyse et logique',precision:'Rigueur et organisation',hands:'Gestes et pratique',digital:'Numérique et technique',creative:'Créativité',teaching:'Transmission',care:'Écoute et accompagnement',outdoor:'Terrain et mouvement',autonomy:'Autonomie',stability:'Cadre et régularité'};
const Q=[
['Discuter avec une personne que je viens de rencontrer.','Même dans une file d’attente, je trouve un sujet de conversation.',{relation:1,persuasion:.3},0],
['Chercher la solution à une énigme.','Un petit mystère à résoudre ? Je retrousse mes manches.',{analysis:1},1],
['Réparer un objet plutôt que le remplacer.','Le vélo qui grince : défi accepté !',{hands:1,analysis:.3},2],
['Organiser une sortie pour tout le groupe.','Horaires, trajets, réservations… le chef d’orchestre, c’est moi.',{precision:.7,leadership:.7},3],
['Imaginer un nouveau concept ou une déco.','Les idées arrivent parfois avant le café.',{creative:1},4],
['Expliquer un truc que je connais à quelqu’un.','J’aime le moment où l’autre dit « Ah, j’ai compris ! »',{teaching:1,relation:.3},5],
['Écouter quelqu’un qui traverse une difficulté.','Sans forcément lui donner une solution toute faite.',{care:1,relation:.4},6],
['Convaincre quelqu’un avec de bons arguments.','J’aime discuter, négocier et trouver un accord.',{persuasion:1,relation:.4},7],
['Faire parler les chiffres ou un tableau.','Les colonnes et les graphiques ne me font pas peur.',{analysis:.8,precision:.5},8],
['Jouer à des jeux vidéo ou découvrir de nouvelles applis.','Un loisir n’est pas un métier : ici, on explore la curiosité.',{digital:.45,creative:.15},9],
['Faire du vélo, marcher ou bricoler dehors.','Je préfère parfois les baskets à la chaise de bureau.',{outdoor:.65,hands:.2},10],
['Préparer, classer et distribuer des objets.','Un colis à la bonne adresse, ça fait plaisir.',{precision:.7,outdoor:.35},11],
['Prendre une décision pour une équipe.','Pas besoin d’être le chef de tout : j’aime assumer un choix.',{leadership:1,autonomy:.4},12],
['Lire tranquillement ou travailler seul sur un sujet.','Un peu de calme, ça recharge mes batteries.',{autonomy:.8,analysis:.3},13],
['Aider quelqu’un à se débrouiller avec son téléphone ou son ordinateur.','Quand le fameux bouton est enfin trouvé !',{digital:.7,teaching:.6,care:.2},14],
['Vérifier que tout est juste avant de terminer.','Même les petites erreurs me sautent aux yeux.',{precision:1,analysis:.3},15],
['Accueillir des clients toute la journée.','Plusieurs personnes, plusieurs besoins, plusieurs sourires.',{relation:1,care:.3},0],
['Découvrir pourquoi une machine ou un système ne fonctionne pas.','Je veux savoir ce qui se cache derrière le problème.',{analysis:.8,hands:.5,digital:.4},1],
['Construire ou assembler quelque chose de mes mains.','Je préfère voir le résultat à la fin de la journée.',{hands:1},2],
['Gérer plusieurs tâches avec des échéances différentes.','Un calendrier bien tenu, c’est rassurant.',{precision:.8,leadership:.3},3],
['Créer un texte, une vidéo, un visuel ou une histoire.','J’aime inventer et donner forme à mes idées.',{creative:1,digital:.3},4],
['Faire progresser un collègue débutant.','Je peux lui montrer, le laisser essayer et recommencer.',{teaching:1,care:.4},5],
['Accompagner une personne sans décider à sa place.','Comprendre son besoin et respecter son rythme.',{care:1,teaching:.3},6],
['Proposer un produit ou un service et traiter les objections.','Je trouve motivant de chercher la bonne solution pour le client.',{persuasion:1,relation:.5},7],
['Contrôler des budgets, des dossiers ou des opérations.','J’aime quand les comptes sont clairs.',{analysis:.7,precision:.8},8],
['Apprendre à utiliser des logiciels complexes.','Je suis prêt à comprendre comment ça fonctionne.',{digital:1,analysis:.4},9],
['Travailler sur le terrain, même quand les conditions varient.','Des journées qui ne se ressemblent pas toujours.',{outdoor:1,autonomy:.3},10],
['Suivre une tournée, un itinéraire ou des consignes de livraison.','Je trouve satisfaisant de mener un parcours à son terme.',{outdoor:.7,precision:.6,stability:.3},11],
['Coordonner les efforts de plusieurs collègues.','Aider l’équipe à tenir un cap sans tout faire moi-même.',{leadership:1,relation:.4},12],
['Avoir de longues plages de concentration sans interruptions.','Je peux me plonger dans un sujet et avancer à mon rythme.',{autonomy:.8,analysis:.5},13],
['Tester et améliorer une méthode de travail.','J’aime comprendre ce qui marche et ce qui peut mieux marcher.',{analysis:.7,digital:.3,creative:.3},14],
['Respecter des règles précises et des procédures.','Un cadre clair m’aide à travailler efficacement.',{precision:.8,stability:.8},15],
['Travailler avec des objectifs commerciaux chiffrés.','Je pourrais chercher à améliorer mes résultats chaque mois.',{persuasion:1,analysis:.3},7],
['Prendre des responsabilités, même quand il faut arbitrer.','Faire un choix difficile fait partie du rôle.',{leadership:1,autonomy:.4},12],
['Travailler dans un environnement accueillant et respectueux.','Ce n’est pas un critère d’aptitude : c’est une préférence d’environnement.',{},6,'respect'],
['Avoir des horaires réguliers et un cadre de travail prévisible.','Je sais que cela peut compter dans mon équilibre.',{stability:1},3],
['Bouger régulièrement plutôt que rester assis.','Je préfère une journée active à une journée immobile.',{outdoor:1,hands:.3},10],
['Apprendre de nouvelles compétences pour changer de métier.','Même si je dois reprendre une formation, je suis prêt à explorer.',{},5,'training'],
['Pouvoir choisir ma façon de travailler et prendre des initiatives.','J’aime avoir une marge de manœuvre.',{autonomy:1,creative:.3},13],
['Faire un travail utile, même sans être au premier plan.','J’aime contribuer concrètement au fonctionnement d’un service.',{care:.6,precision:.4},11]
];
// Les questions de loisirs pèsent peu. Les valeurs d'environnement restent hors du score métier.
const jobs=[
{title:'Commerce, vente et relation client',examples:'Commercial B2B, conseiller clientèle, chargé d’affaires, vendeur spécialisé',w:{relation:3,persuasion:4,autonomy:1,analysis:1},why:'Échanger, comprendre un besoin et argumenter.',next:'Tester un entretien de vente ou interroger un commercial sur son quotidien.'},
{title:'Management et coordination d’équipe',examples:'Chef d’équipe, manager de proximité, responsable opérationnel, directeur à terme',w:{leadership:4,relation:2,precision:2,autonomy:1},why:'Organiser, décider et accompagner le travail collectif.',next:'Explorer d’abord une mission de coordination ; une direction exige généralement expérience, compétences et responsabilités démontrées.'},
{title:'Banque, assurance et gestion financière',examples:'Conseiller bancaire, gestionnaire d’assurance, assistant comptable, chargé de dossiers',w:{analysis:3,precision:3,relation:2,stability:1},why:'Analyser des chiffres et sécuriser des dossiers, avec ou sans contact client selon le poste.',next:'Comparer les métiers de conseil et de back-office ; vérifier les qualifications et obligations professionnelles.'},
{title:'Logistique, services postaux et distribution',examples:'Agent de tri, préparateur de commandes, facteur, coordinateur logistique',w:{precision:3,outdoor:2,hands:2,stability:1},why:'Organiser des flux, suivre des consignes et produire un résultat concret.',next:'Comparer tri en centre, tournée et gestion de stock ; vérifier les conditions physiques et horaires des offres.'},
{title:'Technique, maintenance et artisanat',examples:'Technicien de maintenance, réparateur, mécanicien, artisan',w:{hands:4,analysis:3,autonomy:1,outdoor:1},why:'Résoudre des problèmes concrets et réparer ou fabriquer.',next:'Explorer un atelier découverte et les qualifications nécessaires au métier.'},
{title:'Numérique, informatique et systèmes',examples:'Technicien support, développeur junior, administrateur systèmes, testeur logiciel',w:{digital:4,analysis:3,autonomy:2,precision:1},why:'Comprendre des outils, résoudre des problèmes et apprendre en continu.',next:'Tester un projet d’initiation et vérifier les compétences attendues dans les offres.'},
{title:'Création, communication et médias',examples:'Graphiste, vidéaste, chargé de communication, rédacteur',w:{creative:4,digital:2,autonomy:2,relation:1},why:'Imaginer, communiquer et transformer des idées en réalisations.',next:'Réaliser un petit portfolio et rencontrer des professionnels.'},
{title:'Formation, tutorat et transmission',examples:'Formateur interne, tuteur, animateur pédagogique, formateur professionnel',w:{teaching:4,relation:2,care:2,precision:1},why:'Expliquer, adapter son approche et aider d’autres personnes à progresser.',next:'Animer une courte séquence test ; ORIZEON peut vous aider à construire votre pédagogie.',formateur:true},
{title:'Accompagnement, insertion et services humains',examples:'Conseiller en insertion, accompagnateur professionnel, médiateur, assistant de service',w:{care:4,relation:3,teaching:1,precision:1},why:'Écouter, soutenir un parcours et aider à trouver une solution.',next:'Vérifier les formations ou diplômes propres aux fonctions visées, notamment celles qui sont réglementées.'},
{title:'Administration, organisation et qualité',examples:'Assistant administratif, gestionnaire de dossiers, assistant qualité, coordinateur administratif',w:{precision:4,stability:2,analysis:2,autonomy:1},why:'Structurer l’information, appliquer des procédures et fiabiliser le travail.',next:'Comparer les offres en entreprise, association et secteur public.'},
{title:'Expertise, contrôle et inspection technique',examples:'Diagnostiqueur immobilier, contrôleur qualité, technicien inspection, auditeur à terme',w:{analysis:3,precision:3,hands:1,outdoor:2,autonomy:1},why:'Observer, vérifier et justifier des conclusions sur le terrain.',next:'Identifier les certifications, habilitations et prérequis obligatoires selon le domaine.'},
{title:'Terrain, environnement et espaces extérieurs',examples:'Agent espaces verts, technicien environnement, agent de terrain, opérateur de service',w:{outdoor:4,hands:3,autonomy:1,precision:1},why:'Être actif, observer et intervenir concrètement dans des environnements variés.',next:'Explorer une immersion et les conditions réelles d’activité.'},
{title:'Accueil, tourisme et services',examples:'Agent d’accueil, réceptionniste, conseiller tourisme, chargé de service aux usagers',w:{relation:4,care:2,precision:2,persuasion:1},why:'Accueillir, orienter et faciliter le quotidien des personnes.',next:'Comparer accueil physique, accueil téléphonique et fonctions de service.'},
{title:'Gestion de projet et amélioration des processus',examples:'Assistant chef de projet, coordinateur projet, chargé d’organisation, responsable amélioration continue',w:{leadership:2,precision:3,analysis:3,autonomy:2},why:'Planifier des étapes, coordonner des ressources et résoudre des écarts.',next:'Essayer une mission projet et identifier les outils ou qualifications utiles.'},
{title:'Entrepreneuriat et activité indépendante',examples:'Consultant indépendant, artisan à son compte, prestataire spécialisé, créateur d’activité',w:{autonomy:4,persuasion:2,leadership:1,creative:2,precision:1},why:'Prendre des initiatives, structurer une offre et développer une activité.',next:'Explorer les contraintes de revenus, de gestion, de qualification et de prospection avant toute décision.'}
];
let idx=0, answers=Array(Q.length).fill(null), done=false;
const $=s=>root.querySelector(s), get=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const card=$('.career-question'),progress=$('progress'),num=$('.career-count'),stage=$('.career-stage'),question=$('#career-question'),caption=$('.career-caption'),art=$('.career-art'),choices=$('.career-choices'),back=$('[data-back]'),next=$('[data-next]'),result=$('.career-results');
const options=[['😄','J’adore',3],['🙂','J’aime bien',2],['🤔','Ça dépend',1],['🙅','Je n’aime pas',0]];
const phases=['Faisons connaissance','Mes réflexes au quotidien','Mon environnement de travail','Mes talents à explorer','Ce qui me motive'];
function display(focus=true){
 done=false;result.hidden=true;card.hidden=false;let q=Q[idx];
 progress.max=Q.length;progress.value=answers.filter(x=>x!==null).length;num.textContent='Question '+(idx+1)+' sur '+Q.length;stage.textContent=phases[Math.min(phases.length-1,Math.floor(idx/8))];question.textContent=q[0];caption.textContent=q[1];art.style.setProperty('--sprite-x',(q[3]%4)*100/3+'%');art.style.setProperty('--sprite-y',Math.floor(q[3]/4)*100/3+'%');art.dataset.cell=q[3];
 choices.replaceChildren();options.forEach(([emoji,label,value])=>{let b=get('button',null,'career-choice');b.type='button';b.setAttribute('aria-pressed',String(answers[idx]===value));let em=get('span',emoji,'choice-emoji');em.setAttribute('aria-hidden','true');b.append(em,get('span',label));b.addEventListener('click',()=>{answers[idx]=value;if(idx<Q.length-1){idx++;display()}else showResults()});choices.append(b)});
 back.disabled=idx===0;next.disabled=answers[idx]===null;next.textContent=idx===Q.length-1?'Voir mes pistes':'Suivant';if(focus)question.focus({preventScroll:true});
}
function compute(a){
 let scores={},weights={};Object.keys(dimensions).forEach(k=>{scores[k]=0;weights[k]=0});
 Q.forEach((q,i)=>{for(const [k,w] of Object.entries(q[2])){scores[k]+=w*a[i];weights[k]+=w}});
 let values=Object.fromEntries(Object.keys(scores).map(k=>[k,scores[k]/Math.max(weights[k],.01)]));
 let ranked=jobs.map(j=>{let sum=0,w=0;for(const [k,v] of Object.entries(j.w)){sum+=values[k]*v;w+=v}return {...j,score:sum/w,top:Object.keys(j.w).sort((a,b)=>values[b]*j.w[b]-values[a]*j.w[a]).slice(0,3)}}).sort((a,b)=>b.score-a.score);
 return {values,ranked}
}
function showResults(){
 if(answers.some(x=>x===null)){idx=answers.indexOf(null);display();return}
 done=true;card.hidden=true;result.hidden=false;progress.value=Q.length;num.textContent='40 questions terminées';stage.textContent='Vos pistes';result.replaceChildren();
 let {values,ranked}=compute(answers);let high=Object.entries(values).sort((a,b)=>b[1]-a[1]);let spread=ranked[0].score-ranked[ranked.length-1].score;
 let head=get('h2','Voici votre carte d’exploration');head.tabIndex=-1;result.append(head,get('p',ranked[0].score<1.25?'Vos préférences sont plutôt réservées : aucune famille ne se détache nettement. Prenez les pistes comme des invitations à explorer.':spread<.35?'Vos réponses dessinent un profil polyvalent : plusieurs univers vous correspondent assez également.':'Vos réponses font ressortir plusieurs univers professionnels à explorer. Ce n’est ni une mesure d’aptitudes ni un verdict.'));
 let traits=get('div',null,'career-traits');high.slice(0,4).forEach(([k,v])=>{let el=get('div',null,'career-trait');el.append(get('strong',dimensions[k]),get('span',v>=2.35?'Très présent':v>=1.65?'Plutôt présent':v>=.85?'À explorer':'Peu exprimé'));traits.append(el)});result.append(traits);
 let list=get('div',null,'career-matches');ranked.slice(0,5).forEach((j,i)=>{let item=get('article',null,'card career-match');let rank=get('div','Piste '+(i+1),'eyebrow');item.append(rank,get('h3',j.title),get('p',j.why),get('strong','Exemples de métiers'),get('p',j.examples),get('p','Préférences associées : '+j.top.map(k=>dimensions[k]).join(', '),'small muted'),get('strong','Prochaine étape'),get('p',j.next));if(j.formateur){let a=get('a','Découvrir les formations ORIZEON','inline-link');a.href='/formations/#fondamentaux';item.append(a)}list.append(item)});result.append(list);
 let prefs=get('div',null,'card career-context');prefs.append(get('h3','À ne pas oublier dans votre choix'));let details=[];
 const respect=answers[Q.findIndex(q=>q[4]==='respect')], training=answers[Q.findIndex(q=>q[4]==='training')];
 if(respect>=2)details.push('Vérifier le climat relationnel, le respect et les pratiques managériales de chaque employeur.');
 if(values.stability>=2)details.push('Privilégier les offres aux horaires et responsabilités bien définis.');
 if(values.autonomy>=2.1)details.push('Explorer les postes laissant une marge de décision et d’initiative.');
 if(training<2)details.push('Commencer par des métiers accessibles avec vos acquis, ou une immersion courte avant une formation longue.');else details.push('Comparer les parcours de formation, leur durée, leurs prérequis et leurs débouchés.');
 details.push('Vérifier les métiers dans les offres réelles et lors d’entretiens d’information : qualifications, mobilité, rémunération, horaires et conditions de travail.');
 let ul=get('ul');details.forEach(t=>ul.append(get('li',t)));prefs.append(ul);result.append(prefs);
 let call=get('div',null,'career-cta card');call.append(get('h3','Et maintenant ?'),get('p','Martine Coudray peut vous aider à approfondir les pistes qui vous intéressent et à construire les prochaines étapes. Vos réponses ne sont ni enregistrées ni transmises.'));
 let links=get('div',null,'actions');for(const [href,label,cl] of [['/bilan-de-competences/','Comprendre le bilan de compétences','btn'],['/contact/?type=bilan','Échanger avec Martine','btn secondary'],['/outils/test-formateur/','Faire le test formateur','btn secondary']]){let a=get('a',label,cl);a.href=href;links.append(a)}call.append(links);let again=get('button','Recommencer le test','inline-link');again.type='button';again.addEventListener('click',()=>{answers.fill(null);idx=0;display()});call.append(again);result.append(call);head.focus({preventScroll:true});result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}
back.addEventListener('click',()=>{if(idx>0){idx--;display()}});
next.addEventListener('click',()=>{if(answers[idx]===null)return;if(idx<Q.length-1){idx++;display()}else showResults()});
root.querySelector('[data-restart]').addEventListener('click',()=>{if(answers.some(x=>x!==null)&&!confirm('Recommencer le questionnaire ? Vos réponses actuelles seront effacées.'))return;answers.fill(null);idx=0;display()});
display(false);
})();
