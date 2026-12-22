from pathlib import Path
import re, shutil
OLD='coaching-prise-de-parole'; NEW='coaching-professionnel'
BODY='''<section class="page-hero"><div class="wrap"><div class="eyebrow">Formation et coaching professionnel</div><h1>L’humain au cœur de la performance pédagogique</h1><p>Développer les compétences, mobiliser les ressources et accompagner chaque formateur vers ses objectifs professionnels.</p><a class="btn" href="/contact/">Échanger sur mon objectif</a></div></section>
<section class="section"><div class="wrap"><div class="grid two"><div><h2>Pourquoi associer formation et coaching ?</h2><p>La formation apporte les méthodes de transmission, d’animation et de gestion de groupe. Le coaching aide à identifier les obstacles à leur mise en pratique et à mobiliser les ressources propres à chaque personne. Notre ambition est de remettre l’humain au centre de la formation, au-delà de la seule acquisition de techniques.</p><p>Un formateur peut connaître les méthodes de gestion de groupe sans parvenir à les appliquer. Sylvain travaille les compétences pédagogiques ; Martine accompagne la personne dans la recherche de solutions et le passage à l’action.</p></div><article class="card"><div class="eyebrow">Intervenante coaching</div><h2>Martine Coudray</h2><p>Accompagnement vers un objectif choisi, identification des freins professionnels et émotionnels, mobilisation des compétences, motivations et ressources personnelles, confiance en ses capacités, autonomie et mise en action.</p><p>Le coaching est adapté à la personne et à son objectif. Il ne constitue pas un traitement psychologique.</p></article></div></div></section>
<section class="section alt"><div class="wrap"><h2>Un accompagnement adapté à chaque formateur</h2><div class="grid"><article class="card"><h3>Coaching individuel</h3><p>Clarifier un objectif personnel, explorer les freins et les ressources, définir un plan d’action et suivre les progrès.</p></article><article class="card"><h3>Coaching collectif</h3><p>Travailler les objectifs communs, partager les expériences et mobiliser les ressources du groupe.</p></article><article class="card"><h3>Parcours mixte</h3><p>Associer formation pédagogique, ateliers collectifs et entretiens individuels avant ou après la mise en pratique, selon le programme choisi.</p></article></div><h2>Pour les débutants et les formateurs expérimentés</h2><p>Construire sa posture professionnelle, adapter ses méthodes, gérer les situations difficiles ou retrouver une dynamique de progression. Pour les organismes, nous proposons également des accompagnements d’équipes sur mesure.</p><p>Les échanges personnels restent volontaires et confidentiels dans les limites légales. Le bilan destiné à l’organisme porte sur les résultats pédagogiques, non sur le contenu personnel des entretiens.</p><a class="btn" href="/centres-de-formation/">Découvrir les offres équipes</a> <a class="btn" href="/formations/">Découvrir les formations</a></div></section>'''
REDIRECT='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://orizeon.fr/coaching-professionnel/"><meta http-equiv="refresh" content="0;url=/coaching-professionnel/"><title>Coaching professionnel ORIZEON</title></head><body><a href="/coaching-professionnel/">Accéder au coaching professionnel</a></body></html>'
def fix(root):
 root=Path(root); pub=root/'public'; old=pub/OLD/'index.html'; new=pub/NEW/'index.html'
 candidates=[p for p in (new,old) if p.exists() and re.search(r'<main\b',p.read_text(encoding='utf-8'),re.I)]
 if not candidates: raise RuntimeError('Page coaching source introuvable')
 s=candidates[0].read_text(encoding='utf-8'); s,n=re.subn(r'(<main\b[^>]*>).*?(</main>)',lambda m:m[1]+BODY+m[2],s,count=1,flags=re.S|re.I)
 if n!=1: raise RuntimeError('Structure main introuvable')
 s=re.sub(r'<title>.*?</title>','<title>Coaching professionnel pour formateurs | ORIZEON</title>',s,flags=re.S|re.I)
 s=re.sub(r'(<meta\b[^>]*(?:name|property)=["\'](?:description|og:description|twitter:description)["\'][^>]*content=["\'])[^"\']*(["\'])',r'\g<1>Formation et coaching professionnel : objectifs, ressources, freins et performance pédagogique.\2',s,flags=re.I)
 new.parent.mkdir(exist_ok=True); new.write_text(s,encoding='utf-8')
 for p in pub.rglob('*.html'):
  if p==old: continue
  s=p.read_text(encoding='utf-8')
  s=re.sub(r'(<a\b[^>]*href=["\'][^"\']*coaching-(?:prise-de-parole|professionnel)[^"\']*["\'][^>]*>)(\s*)(?:Prise de parole|Coaching prise de parole)(\s*)(</a>)',r'\1\2Coaching professionnel\3\4',s,flags=re.I)
  s=s.replace(OLD,NEW).replace('Coach en prise de parole et accompagnement des personnes timides, Martine Coudray anime la journée consacrée à l’aisance orale, la confiance et la communication devant un public.','Martine Coudray accompagne les professionnels vers leurs objectifs en mobilisant leurs ressources et en identifiant les freins à la mise en action.')
  p.write_text(s,encoding='utf-8')
 old.parent.mkdir(exist_ok=True);old.write_text(REDIRECT,encoding='utf-8')
 sitemap=pub/'sitemap.xml'
 if sitemap.exists():
  import xml.etree.ElementTree as ET
  tree=ET.parse(sitemap); seen=set()
  for el in list(tree.getroot()):
   loc=next((x for x in el if x.tag.endswith('loc')),None)
   if loc is not None and loc.text:
    loc.text=loc.text.replace(OLD,NEW)
    if loc.text in seen: tree.getroot().remove(el)
    seen.add(loc.text)
  ET.register_namespace('', 'http://www.sitemaps.org/schemas/sitemap/0.9');tree.write(sitemap,encoding='utf-8',xml_declaration=True)
 for p in pub.rglob('*.html'):
  if p!=old and OLD in p.read_text(encoding='utf-8'): raise RuntimeError('Ancien lien : '+str(p))
 print('Coaching et liens contrôlés sur',len(list(pub.rglob('*.html'))),'pages HTML')
