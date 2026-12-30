import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
const root=resolve('public'),cfg=JSON.parse(readFileSync('config.json','utf8')),domain=cfg.domain;
if(!cfg.indexEditorial||process.env.VERCEL_ENV!=='production'){console.log('Indexation éditoriale réservée à la production');process.exit(0)}
const sitemap=join(root,'sitemap.xml'),xml=readFileSync(sitemap,'utf8');
const candidate=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const allow=p=>p==='/'||p.startsWith('/formations/')||p.startsWith('/ressources/')||p.startsWith('/outils/')||['/solutions/','/animateurs/','/bilan-de-competences/','/financements/','/catalogue/'].includes(p)||['/a-propos/','/centres-de-formation/','/coaching-professionnel/','/evaluation-pedagogique/','/contact/','/tarifs/','/calendrier/'].includes(p);
const kept=[];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

for(const u of candidate){
 const parsed=new URL(u);if(parsed.origin!==domain||!allow(parsed.pathname))continue;
 const f=resolve(root,'.'+parsed.pathname,'index.html');
 if(!f.startsWith(root+'/')||!existsSync(f))throw Error('Page éditoriale absente : '+parsed.pathname);
 let html=readFileSync(f,'utf8');const robot=/<meta name="robots" content="[^"]*">/i;if(!robot.test(html))throw Error('Meta robots absente : '+parsed.pathname);
 html=html.replace(robot,'<meta name="robots" content="index,follow,max-image-preview:large">');
 html=html.replaceAll('Ouverture prochaine – demandes par e-mail','Informations et demandes par e-mail');
 if(cfg.legal.vatMode==='exempt' && !html.includes('TVA exonérée pour les actions') && (parsed.pathname.startsWith('/formations/')||['/','/tarifs/','/calendrier/'].includes(parsed.pathname)))html=html.replace('<main id="main">','<main id="main"><div class="wrap"><p class="notice">TVA exonérée pour les actions de formation professionnelle éligibles (article 261, 4-4° a du CGI). Pour le conseil ou les prestations distinctes, le devis précise le régime applicable.</p></div>');
 // Les offres et prix restent indicatifs et aucune inscription définitive n’est acceptée en mode catalogue.
 if(!cfg.published)html=html.replace('<main id="main">','<main id="main"><div class="wrap"><p class="notice">Catalogue accessible au public. Tarifs indicatifs et modalités confirmés individuellement avant engagement. Demandes d’information uniquement, aucune réservation ou paiement automatique.</p></div>');
 writeFileSync(f,html);kept.push(u);
}
const legal=join(root,'mentions-legales/index.html');
let legalHtml=readFileSync(legal,'utf8');
if(cfg.legal.mediator&&!legalHtml.includes('49 rue de Ponthieu'))legalHtml=legalHtml.replace('<h2>Propriété intellectuelle</h2>','<h2>Médiation de la consommation</h2><p>'+esc(cfg.legal.mediator)+' <a href="https://www.cm2c.net/comment-nous-saisir.php">Saisir CM2C</a>.</p><h2>Propriété intellectuelle</h2>');
if(cfg.legal.vatMode==='exempt'&&!legalHtml.includes('<h2>TVA</h2>'))legalHtml=legalHtml.replace('<h2>Déclaration d’activité</h2>','<h2>TVA</h2><p>Les actions de formation professionnelle éligibles sont exonérées de TVA (article 261, 4-4° a du CGI). Les prestations distinctes relèvent du régime applicable précisé au devis.</p><h2>Déclaration d’activité</h2>');
writeFileSync(legal,legalHtml);
if(!kept.includes(domain+'/'))throw Error('Accueil absent du sitemap');
writeFileSync(sitemap,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+kept.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>');
writeFileSync(join(root,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n');
writeFileSync(join(root,'llms.txt'),'# ORIZEON\n\nCatalogue public des formations et ressources pédagogiques.\n\n'+kept.map(u=>'- '+u).join('\n')+'\n');
console.log(kept.length+' pages éditoriales ouvertes à l’indexation, formulaires et publication commerciale inchangés.');

const related="<div><h3>Nos autres activités</h3><a href=\"https://www.diaghunter.com/\">Diag Hunter – services et accompagnement métier</a><a href=\"https://diaghunter.fr/\">Diagnostic immobilier – vente et location</a><a href=\"https://xn--travaux-rnovation-entretien-joc.fr/\">Expertise Travaux – rénovation et devis</a></div>";
function crosslinks(dir){for(const x of readdirSync(dir,{withFileTypes:true})){const p=join(dir,x.name);if(x.isDirectory())crosslinks(p);else if(x.name.endsWith('.html')){let s=readFileSync(p,'utf8');if(s.includes('</footer>')&&!s.includes('Nos autres activités')){s=s.replace('</footer>','<div class="wrap">'+related+'</div></footer>');writeFileSync(p,s)}}}}crosslinks(root);

