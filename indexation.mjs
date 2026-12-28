import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
const root=resolve('public'),cfg=JSON.parse(readFileSync('config.json','utf8')),domain=cfg.domain;
if(!cfg.indexEditorial||process.env.VERCEL_ENV!=='production'){console.log('Indexation éditoriale réservée à la production');process.exit(0)}
const sitemap=join(root,'sitemap.xml'),xml=readFileSync(sitemap,'utf8');
const candidate=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const allow=p=>p==='/'||p.startsWith('/formations/')||p.startsWith('/ressources/')||['/a-propos/','/centres-de-formation/','/coaching-professionnel/','/evaluation-pedagogique/'].includes(p);
const kept=[];
for(const u of candidate){
 const parsed=new URL(u);if(parsed.origin!==domain||!allow(parsed.pathname))continue;
 const f=resolve(root,'.'+parsed.pathname,'index.html');
 if(!f.startsWith(root+'/')||!existsSync(f))throw Error('Page éditoriale absente : '+parsed.pathname);
 let html=readFileSync(f,'utf8');const robot=/<meta name="robots" content="[^"]*">/i;if(!robot.test(html))throw Error('Meta robots absente : '+parsed.pathname);
 html=html.replace(robot,'<meta name="robots" content="index,follow,max-image-preview:large">');
 html=html.replaceAll('Ouverture prochaine – demandes par e-mail','Informations et demandes par e-mail');
 // Les offres et prix restent indicatifs et aucune inscription définitive n’est acceptée en mode catalogue.
 if(!cfg.published)html=html.replace('<main id="main">','<main id="main"><div class="wrap"><p class="notice">Catalogue accessible au public. Tarifs indicatifs et modalités confirmés individuellement avant engagement. Demandes d’information uniquement, aucune réservation ou paiement automatique.</p></div>');
 writeFileSync(f,html);kept.push(u);
}
if(!kept.includes(domain+'/'))throw Error('Accueil absent du sitemap');
writeFileSync(sitemap,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+kept.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>');
writeFileSync(join(root,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n');
writeFileSync(join(root,'llms.txt'),'# ORIZEON\n\nCatalogue public des formations et ressources pédagogiques.\n\n'+kept.map(u=>'- '+u).join('\n')+'\n');
console.log(kept.length+' pages éditoriales ouvertes à l’indexation, formulaires et publication commerciale inchangés.');
