# -*- coding: utf-8 -*-
"""Mise à jour locale ORIZEON. Python 3.10+, sans dépendance externe."""
import json, pathlib, shutil, tempfile, subprocess, sys, re, datetime, html
ROOT=pathlib.Path(__file__).resolve().parent
BIO='Martine Coudray accompagne les professionnels vers leurs objectifs : identifier les freins, mobiliser leurs ressources, compétences et motivations, puis choisir des actions concrètes.'
PAIRS={
'ORIZEON forme celles et ceux qui forment. Développez une pédagogie claire, concrète et humaine, en présentiel comme en visioconférence.':'ORIZEON associe formation de formateurs et coaching professionnel pour développer les compétences pédagogiques et les mettre en pratique, en présentiel ou en visioconférence.',
'Oser prendre la parole.':'Développer les compétences. Mobiliser les ressources.',
'La maîtrise d’un sujet ne suffit pas toujours pour être à l’aise devant un public. Une journée dédiée à la timidité, à la posture et à la prise de parole complète chaque formation.':'La pédagogie apporte les méthodes. Le coaching aide à clarifier un objectif, identifier les freins et mobiliser les ressources nécessaires à sa réalisation.',
'01 · S’exprimer avec clarté':'01 · Clarifier','Construire un message et l’adapter à l’auditoire.':'Définir un objectif professionnel observable.',
'02 · Prendre sa place':'02 · Mobiliser','Travailler la voix, les silences, le regard et le trac.':'Identifier les obstacles et les ressources disponibles.',
'Présenter, recevoir un retour bienveillant et recommencer.':'Expérimenter, mesurer les progrès et ajuster son plan d’action.',
'Prendre la parole avec plus d’aisance.':'Mobiliser ses ressources pour atteindre un objectif.',
'Journée complémentaire : prise de parole (7 h)':'Coaching professionnel intégré',
'Identifier le trac, clarifier son message, travailler la voix et la posture, présenter une séquence, recevoir un feedback et refaire un passage.':'Clarifier un objectif, identifier les freins et les ressources, explorer les solutions et définir un plan d’action.',
'coaching prise de parole':'coaching professionnel','Coaching prise de parole':'Coaching professionnel','coaching oral':'coaching professionnel','Coaching oral':'Coaching professionnel',
'sept heures de prise de parole':'sept heures de coaching professionnel',
"('coaching-prise-de-parole','Prise de parole')":"('coaching-prise-de-parole','Coaching professionnel')",
'Une intervenante spécialisée en prise de parole':'Une intervenante en coaching professionnel',
'Le coaching ORIZEON vise une communication professionnelle plus claire et des outils utilisables en formation.':'Le coaching ORIZEON accompagne un objectif professionnel choisi et la mobilisation des ressources personnelles.',
'7 h de coaching professionnel incluses':'Coaching professionnel inclus',
'une journée complète de coaching professionnel de 7 heures pour toute formation du catalogue':'un accompagnement de coaching professionnel selon le programme choisi',
'une journée complète de coaching incluse':'un accompagnement de coaching inclus',
'une journée de coaching professionnel.':'un accompagnement de coaching professionnel.',
'Le coaching professionnel de 7 heures est compris dans tous les tarifs de formation.':'Le coaching professionnel prévu au programme est compris dans les tarifs de formation.',
'Le coaching professionnel de 7 h est inclus dans la durée et le prix annoncés.':'Le coaching professionnel prévu au programme est inclus dans la durée et le prix annoncés.',
'Coaching professionnel de 7 heures inclus, en complément des heures pédagogiques.':'Coaching professionnel inclus selon le déroulé du parcours.',
'à une journée supplémentaire de sept heures de coaching professionnel':'à un accompagnement de coaching professionnel selon le parcours',
'Le coaching professionnel est-il facultatif ?':'Comment se déroule le coaching professionnel ?',
'Non. Il fait partie intégrante des formations ORIZEON, sans option payante supplémentaire.':'Il est intégré au programme sans supplément. Le partage d’informations personnelles reste volontaire.',
}
COACH='''<section class="page-hero"><div class="wrap"><div class="eyebrow">Formation et coaching professionnel</div><h1>Mobilisez votre potentiel pédagogique</h1><p>Acquérir des méthodes est une première étape. Le coaching aide à les mettre en pratique en mobilisant vos ressources et en travaillant sur les freins à un objectif choisi.</p><a class="btn" href="/contact/">Échanger sur mon objectif</a></div></section><section class="section"><div class="wrap"><div class="grid two"><article class="card"><h2>Sylvain Poully — pédagogie</h2><p>Conception, transmission, animation, gestion de groupe et évaluation des acquis.</p></article><article class="card"><h2>Martine Coudray — coaching</h2><p>'''+BIO+'''</p><p>Le coaching ne constitue ni un diagnostic ni un traitement psychologique.</p></article></div><h2>Une démarche en quatre étapes</h2><ol><li>Clarifier un objectif professionnel observable.</li><li>Identifier les freins et les ressources, sans obligation de dévoiler sa vie privée.</li><li>Explorer les solutions et choisir des actions réalisables.</li><li>Expérimenter, mesurer les progrès et ajuster.</li></ol></div></section><section class="section alt"><div class="wrap"><h2>Collectif, individuel ou mixte</h2><div class="grid"><article class="card"><h3>Collectif</h3><p>Objectifs communs, échanges de pratiques et exercices de mobilisation des ressources.</p></article><article class="card"><h3>Individuel</h3><p>Objectif personnel, entretien confidentiel et plan d’action.</p></article><article class="card"><h3>Mixte</h3><p>Positionnement avant la formation, ateliers collectifs et suivi après expérimentation.</p></article></div><p>Les échanges personnels ne sont pas transmis à l’employeur, sous réserve des obligations légales. Les modalités sont définies avant engagement.</p><a class="btn" href="/centres-de-formation/">Découvrir les offres équipes</a></div></section>'''
TEAM='''<section class="section alt"><div class="wrap"><h2>ORIZEON Performance pédagogique</h2><p>Pour les organismes souhaitant renforcer les compétences de leurs formateurs en activité.</p><div class="grid"><article class="card"><h3>Renforcement pédagogique</h3><p>Positionnement, ateliers de pédagogie et gestion de groupe, coaching collectif et suivi individuel selon devis.</p></article><article class="card"><h3>Transformation d’équipe</h3><p>Observation des pratiques, formation adaptée, coaching et plan d’action. Bilan à 30 ou 60 jours.</p></article><article class="card"><h3>Accompagnement récurrent</h3><p>Observations périodiques, ateliers ciblés et suivi des progrès. Sur devis.</p></article></div><p>Le responsable reçoit un bilan pédagogique, pas le contenu confidentiel des entretiens.</p><a class="btn" href="/contact/?type=intra">Demander un devis équipe</a></div></section>'''
PLAN='''<section class="section alt"><div class="wrap"><h2>Parcours renforcés — propositions sur devis</h2><p>Ces formats sont proposés sous réserve de validation du programme et du tarif avant engagement. Ils complètent le catalogue actuel.</p><div class="grid"><article class="card"><h3>Initial professionnel — 45 h</h3><p>35 h de pédagogie, 7 h collectives et 3 h individuelles. Fondamentaux 3 h, apprentissage 4 h, objectifs 3 h, ingénierie 4 h, supports 3 h, animation 4 h, gestion de groupe 4 h, évaluation 3 h, visio 3 h, pratique finale 4 h.</p><p>Coaching individuel avant, à J+15 et J+30.</p></article><article class="card"><h3>Perfectionnement — 21 h</h3><p>14 h de pédagogie : positionnement 2 h, méthodes 3 h, groupe difficile 3 h, engagement 2 h, adaptation 2 h, pratique 2 h. Coaching collectif 5 h et individuel 2 h.</p></article><article class="card"><h3>Spécialisation technique — 28 h</h3><p>21 h de pédagogie appliquée au métier, 5 h collectives et 2 h individuelles.</p></article><article class="card"><h3>Remédiation ciblée — 9 h</h3><p>7 h de pédagogie personnalisée et 2 h de coaching individuel.</p></article></div><a class="btn" href="/contact/">Construire mon parcours</a></div></section>'''
PRIV='<h2>Confidentialité du coaching</h2><p>Les échanges personnels restent confidentiels dans les limites légales. Le bilan transmis à un organisme porte sur les objectifs et résultats pédagogiques, sans contenu personnel des entretiens. Ne communiquez pas de données médicales ou sensibles via les formulaires.</p>'
def patch(source):
    for a,b in PAIRS.items(): source=source.replace(a,b)
    lines=source.splitlines(keepends=True)
    found=set()
    for i,line in enumerate(lines):
        if line.startswith("page('coaching-prise-de-parole',"):
            lines[i]="page('coaching-prise-de-parole','Coaching professionnel pour formateurs','Objectifs, ressources et mise en pratique des compétences pédagogiques.',"+repr(COACH)+")\n";found.add('coach')
        for slug,section in [('centres-de-formation',TEAM),('formations',PLAN),('tarifs',PLAN)]:
            if line.startswith('page('+repr(slug)+','):
                assert line.rstrip().endswith(')'),slug
                lines[i]=line.rstrip()[:-1]+'+'+repr(section)+')\n';found.add(slug)
        if line.startswith('for slug,t,desc,body in ['):
            lines[i]='privacy += '+repr(PRIV)+'\ncgv += '+repr(PRIV)+'\n'+line;found.add('legal')
    if found != {'coach','centres-de-formation','formations','tarifs','legal'}: raise ValueError('Structure du générateur différente : '+str(found))
    result=''.join(lines);compile(result,'build.py','exec');return result

def main():
    if not (ROOT/'build.py').is_file() or not (ROOT/'config.json').is_file() or not (ROOT/'public/index.html').is_file(): raise SystemExit('Placez ce fichier à la racine du dépôt ORIZEON.')
    cfg=json.loads((ROOT/'config.json').read_text(encoding='utf-8'))
    if 'orizeon.fr' not in cfg.get('domain',''): raise SystemExit('Ce dépôt ne semble pas être ORIZEON.')
    original=(ROOT/'build.py').read_text(encoding='utf-8')
    if 'ORIZEON Performance pédagogique</h2>' in original: raise SystemExit('Mise à jour déjà présente. Aucun fichier modifié.')
    new=patch(original);cfg['coach']['bio']=BIO
    with tempfile.TemporaryDirectory() as tmp:
        work=pathlib.Path(tmp)/'orizeon';shutil.copytree(ROOT,work,ignore=shutil.ignore_patterns('.git','node_modules','.vercel','__pycache__'))
        (work/'build.py').write_text(new,encoding='utf-8');(work/'config.json').write_text(json.dumps(cfg,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        subprocess.run([sys.executable,str(work/'build.py')],cwd=work,check=True)
        for path,marker in [('index.html','Mobiliser les ressources'),('coaching-prise-de-parole/index.html','Mobilisez votre potentiel pédagogique'),('centres-de-formation/index.html','ORIZEON Performance pédagogique'),('formations/index.html','45 h')]:
            if marker not in (work/'public'/path).read_text(encoding='utf-8'): raise RuntimeError('Contrôle échoué : '+path)
        changes=[pathlib.Path('build.py'),pathlib.Path('config.json')]+[p.relative_to(work) for p in (work/'public').rglob('*') if p.is_file() and p.suffix in {'.html','.xml','.txt'}]
        changes=[p for p in changes if not (ROOT/p).exists() or (ROOT/p).read_bytes()!=(work/p).read_bytes()]
        backup=ROOT.parent/('ORIZEON_sauvegarde_'+datetime.datetime.now().strftime('%Y%m%d_%H%M%S'));backup.mkdir()
        for p in changes:
            if (ROOT/p).exists(): (backup/p).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/p,backup/p)
        for p in changes: (ROOT/p).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(work/p,ROOT/p);print('Mis à jour :',p)
        print(f'{len(changes)} fichiers modifiés. Sauvegarde : {backup}')
if __name__=='__main__': main()
