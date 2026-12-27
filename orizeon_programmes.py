"""Synchronise le catalogue, les programmes et leurs liens à partir de config.json."""
from pathlib import Path
import json,re,html
from xml.etree import ElementTree as ET
E=lambda x:html.escape(str(x),quote=True)
F=lambda n:f'{n:g}'.replace('.',',')
def money(n):return f'{n:,.0f}'.replace(',',' ')+' € TTC'
def url(c):return '/formations/'+c['slug']+'/'
def duration(c):
 p,g,i=c['hoursSplit'];return ' · '.join([F(p)+' h pédagogie']+([F(g)+' h coaching collectif'] if g else [])+([F(i)+' h coaching individuel'] if i else []))
def price(c):return 'Sur devis' if c.get('quote') else money(c['price'])
def section(s,cls=''):return '<section class="section '+cls+'"><div class="wrap">'+s+'</div></section>'
def hero(title,desc,eyebrow='Formation professionnelle'):return '<section class="page-hero"><div class="wrap"><div class="eyebrow">'+E(eyebrow)+'</div><h1>'+E(title)+'</h1><p>'+E(desc)+'</p></div></section>'
def link(path,label,cls='inline-link'):return '<a class="'+cls+'" href="'+E(path)+'">'+E(label)+'</a>'
def card(c):return '<article class="card"><div class="tag">'+F(sum(c['hoursSplit']))+' h · coaching inclus</div><h3>'+E(c['name'])+'</h3><p class="muted">'+E(c['intro'])+'</p><div class="price">'+price(c)+'</div><p class="small">'+duration(c)+'</p>'+link(url(c),'Voir le programme complet')+'</article>'
def update_page(s,main,title,desc,path,site,course=None):
 s=re.sub(r'<main\b[^>]*>.*?</main>',lambda _: '<main id="main">'+main+'</main>',s,flags=re.S|re.I,count=1)
 s=re.sub(r'<title>.*?</title>',lambda _: '<title>'+E(title)+' | ORIZEON</title>',s,flags=re.S)
 def attr(name,value):
  nonlocal s
  s=re.sub(r'(<meta\b[^>]*(?:name|property)=["\']'+re.escape(name)+r'["\'][^>]*content=["\'])[^"\']*(["\'])',lambda m:m[1]+E(value)+m[2],s,flags=re.I)
 attr('description',desc);attr('og:description',desc);attr('og:title',title+' | ORIZEON');attr('og:url',site+path)
 s=re.sub(r'(<link\b[^>]*rel="canonical"[^>]*href=")[^"]*(")',lambda m:m[1]+site+path+m[2],s)
 schema=[{'@context':'https://schema.org','@type':'Organization','name':'ORIZEON','url':site,'parentOrganization':{'@type':'Organization','name':'DIAG HUNTER'}},{'@context':'https://schema.org','@type':'WebPage','name':title,'description':desc,'url':site+path,'inLanguage':'fr-FR'}]
 if course:schema.append({'@context':'https://schema.org','@type':'Course','name':title,'description':desc,'provider':{'@type':'Organization','name':'ORIZEON','url':site},'timeRequired':'PT'+str(round(sum(course['hoursSplit'])*60))+'M','inLanguage':'fr'})
 s=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _: '<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False).replace('<','\\u003c')+'</script>',s,flags=re.S,count=1)
 return s
def program(c):
 p,g,i=c['hoursSplit']; slug=c['slug']; total=sum(c['hoursSplit'])
 detail=''
 for n,m in enumerate(c['modules'],1):
  detail+='<article class="outline"><h3>'+str(n).zfill(2)+' · '+E(m['title'])+' — '+F(m['hours'])+' h</h3><p>'+E(m['summary'])+'</p><p><strong>Mise en pratique :</strong> '+E(m['activity'])+'</p></article>'
 req='Maîtriser un sujet professionnel à transmettre. Pour les formateurs expérimentés, apporter une séquence ou un support réel anonymisé. Les spécialisations ne délivrent pas de qualification métier.'
 schedule='Les heures individuelles sont organisées par rendez-vous séparés, avant ou après les séances collectives. Pour les parcours mixtes, le suivi après expérimentation est privilégié.'
 if slug=='parcours-complet-formateur':schedule='5 journées de pédagogie (35 h), 1 journée collective (7 h) et 3 rendez-vous individuels d’une heure : avant, à J+15 et à J+30.'
 if slug=='formateur-occasionnel':schedule='14 h de pédagogie, 5 h collectives et deux entretiens individuels d’une heure. Les rendez-vous individuels peuvent être planifiés en dehors des journées collectives.'
 body=hero(c['name'],c['intro'],'Programme détaillé · '+F(total)+' h')+section('<div class="grid two"><div><h2>Public et prérequis</h2><p>'+E(c['public'])+'</p><p>'+E(req)+'</p><h2>Objectifs opérationnels</h2><ul class="list">'+''.join('<li>'+E(x)+'</li>' for x in c['objectives'])+'</ul></div><article class="card"><div class="tag">Durée par participant</div><div class="price">'+F(total)+' h</div><p>'+duration(c)+'</p><div class="price">'+price(c)+'</div><p>Présentiel ou visioconférence. Groupe de 1 à 8 participants ; entretiens individuels séparés. Les horaires et le lieu sont communiqués avant engagement.</p>'+link('/contact/?formation='+slug,'Demander un devis','btn')+link('/calendrier/?formation='+slug,'Consulter les sessions')+'</article></div>')+section('<h2>Déroulé et contenus pédagogiques</h2>'+detail,'alt')+section('<div class="grid two"><div><h2>Organisation et coaching</h2><p>'+E(schedule)+'</p><p>Sylvain Poully : compétences pédagogiques. Martine Coudray : mobilisation des ressources et accompagnement vers un objectif professionnel. Le partage personnel reste volontaire et confidentiel ; le coaching ne remplace pas un soin.</p>'+link('/coaching-professionnel/','Découvrir le coaching')+'</div><div><h2>Méthodes et évaluation</h2><p>Positionnement initial, apports, étude de cas, exercices pratiques et retour individualisé. Mise en situation finale évaluée selon les objectifs, auto-évaluation et plan de progression. Attestation de fin de formation ; pas de certification RNCP/RS annoncée.</p><p>Supports, fiches pratiques et exercices remis dans le cadre du parcours. Aménagements étudiés avant inscription. Délai d’accès selon disponibilité ; paiement par lien envoyé par e-mail selon les échéances contractuelles.</p>'+link('/contact/','Contact et accessibilité')+'</div></div>')+section(link('/formations/','Retour au catalogue','btn secondary'),'alt')
 return body
def apply(root):
 root=Path(root); pub=root/'public'; cfg=json.loads((root/'config.json').read_text(encoding='utf-8')); courses=cfg['courses']; site=cfg['domain']
 if not all('modules' in c for c in courses):raise ValueError('Programmes incomplets')
 template=(pub/'formations/index.html').read_text(encoding='utf-8')
 groups=[('Formation initiale et polyvalence',['formateur-occasionnel','parcours-complet-formateur','formateur-presentiel-distanciel']),('Perfectionnement et remédiation',['perfectionnement-formateur','remediation-pedagogique']),('Spécialisations métiers',[c['slug'] for c in courses if c['slug'] in ('formateur-diagnostic-immobilier','formateur-metiers-techniques') or c.get('quote')]),('Ateliers ciblés',[c['slug'] for c in courses if c['kind']=='atelier'])]
 by={c['slug']:c for c in courses}
 body=hero('Nos formations de formateurs','Devenir formateur, renforcer sa pédagogie ou se spécialiser : des programmes complets associant formation et coaching professionnel. Tous les prix affichés sont TTC.','Catalogue')
 for n,(title,slugs) in enumerate(groups):body+=section('<h2>'+title+'</h2><div class="grid" style="margin-top:24px">'+''.join(card(by[x]) for x in slugs)+'</div>','alt' if n%2 else '')
 body+=section('<h2>Vous représentez un centre de formation ?</h2><p>Accompagnement sur mesure des équipes, observation formative, coaching et suivi des progrès.</p>'+link('/centres-de-formation/','Découvrir les offres équipes','btn'))
 (pub/'formations/index.html').write_text(update_page(template,body,'Catalogue des formations de formateurs','Programmes détaillés, durées, coaching, pédagogie et spécialisations métiers.', '/formations/',site),encoding='utf-8')
 for c in courses:
  path=pub/url(c).strip('/')/'index.html';path.parent.mkdir(parents=True,exist_ok=True)
  base=path.read_text(encoding='utf-8') if path.exists() else template
  path.write_text(update_page(base,program(c),c['name'],c['intro'][:160],url(c),site,c),encoding='utf-8')
 # Tarif et catalogue synchronisés, en conservant le tableau indépendant des observations.
 path=pub/'tarifs/index.html';s=path.read_text(encoding='utf-8');ev=re.search(r'<div id="evaluation".*?</table></div></div>',s,re.S);ev=ev[0] if ev else ''
 rows=''.join('<tr><td>'+link(url(c),c['name'])+'</td><td>'+F(sum(c['hoursSplit']))+' h</td><td>'+price(c)+'</td></tr>' for c in courses)
 body=hero('Des tarifs transparents','Tous les prix sont TTC. Coaching inclus selon le programme. Règlement par lien de paiement envoyé par e-mail, aucun paiement directement sur le site.','Tarifs')+section('<div class="tablebox"><table><thead><tr><th>Formation</th><th>Durée</th><th>Prix TTC</th></tr></thead><tbody>'+rows+'</tbody></table></div><h2>Organismes de formation</h2><p>Renforcement d’équipe dès 2 990 € TTC ; transformation pédagogique complète dès 4 990 € TTC ; accompagnement annuel sur devis. Coaching complémentaire : 120 à 150 € TTC/h selon devis.</p>'+ev.replace(' HT',' TTC')+link('/contact/','Demander un devis','btn'))
 path.write_text(update_page(s,body,'Tarifs des formations et du coaching','Tarifs TTC, durées et paiement par lien envoyé par e-mail.','/tarifs/',site),encoding='utf-8')
 # Accueil : actualiser les cartes des parcours sans changer le reste du design.
 path=pub/'index.html';s=path.read_text(encoding='utf-8')
 s=re.sub(r'<article class="card">(?:(?!</article>).)*?</article>',lambda m:next((card(c) for c in courses if url(c) in m[0]),m[0]),s,flags=re.S)
 path.write_text(s,encoding='utf-8')
 # Formulaires, calendrier, liens de coaching et menu identique.
 options='<option value="">Autre / à déterminer</option>'+''.join('<option value="'+E(c['slug'])+'">'+E(c['name'])+'</option>' for c in courses)
 for path in pub.rglob('*.html'):
  if path.parent.name=='coaching-prise-de-parole':continue
  s=path.read_text(encoding='utf-8')
  s=s.replace('coaching-prise-de-parole','coaching-professionnel')
  s=re.sub(r'(<a\b[^>]*href="/coaching-professionnel/"[^>]*>)\s*(?:Prise de parole|Coaching prise de parole)\s*(</a>)',r'\1Coaching professionnel\2',s,flags=re.I)
  s=re.sub(r'(<select\b[^>]*(?:name="course"|id="course-filter")[^>]*>).*?(</select>)',lambda m:m[1]+options+m[2],s,flags=re.S)
  for a,b in [('coaching prise de parole','coaching professionnel'),('Coaching prise de parole','Coaching professionnel'),('coaching oral','coaching professionnel'),('Coaching oral','Coaching professionnel'),('un module de coaching professionnel de 7 heures pour toute formation du catalogue','un accompagnement de coaching professionnel adapté au programme'),('une journée complète de coaching professionnel de 7 heures pour toute formation du catalogue','un accompagnement de coaching professionnel selon le programme'),('Tous les tarifs comprennent une journée de coaching professionnel.','Le coaching est intégré selon le programme.'),('Le coaching professionnel de 7 h est inclus dans la durée et le prix annoncés.','Le coaching professionnel prévu au programme est inclus dans la durée et le prix annoncés.'),('Tarifs de lancement proposés, à valider. Le régime de TVA reste à confirmer ; aucun paiement en ligne n’est activé.','Prix TTC. Paiement par lien transmis par e-mail.'),('7 h de coaching professionnel incluses','Coaching professionnel intégré'),('Prendre la parole avec plus d’aisance.','Mobiliser ses ressources pour atteindre un objectif professionnel.')]:
   s=s.replace(a,b)
  if path.parent.name=='calendrier':
   s=s.replace('690 € HT','890 € TTC').replace('690 € TTC','890 € TTC').replace('21 h, dont 7 h de coaching','21 h, dont 5 h de coaching collectif et 2 h d’entretien individuel')
  path.write_text(s,encoding='utf-8')
 # Sitemap et fichier de description : préserver les URLs existantes et l'état d'indexation.
 sm=pub/'sitemap.xml';tree=ET.parse(sm);ns='http://www.sitemaps.org/schemas/sitemap/0.9';tag=lambda x:'{'+ns+'}'+x
 existing={x.find(tag('loc')).text for x in tree.getroot() if x.find(tag('loc')) is not None}
 for c in courses:
  u=site+url(c)
  if u not in existing:ET.SubElement(ET.SubElement(tree.getroot(),tag('url')),tag('loc')).text=u
 ET.register_namespace('',ns);tree.write(sm,encoding='utf-8',xml_declaration=True)
 llms=pub/'llms.txt'
 if llms.exists():
  s=llms.read_text(encoding='utf-8').replace('coaching-prise-de-parole','coaching-professionnel')
  for c in courses:
   if site+url(c) not in s:s+='\n- ['+c['name']+']('+site+url(c)+')'
  llms.write_text(s,encoding='utf-8')
if __name__=='__main__':apply(Path(__file__).resolve().parent)
