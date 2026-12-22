from pathlib import Path
import sys
root=Path(__file__).resolve().parent
p=root/'public'/'index.html'
if not p.exists() or not (root/'vercel.json').exists():
    sys.exit('Placez ce fichier a la racine du depot ORIZEON (a cote de vercel.json).')
s=p.read_text(encoding='utf-8')
if 'ORIZEON' not in s or 'https://orizeon.fr/' not in s: sys.exit('Depot non reconnu.')
pairs=[
('ORIZEON accompagne les formateurs et centres de formation : pédagogie, formation de formateurs, coaching prise de parole inclus, observation et bilan.','Formation de formateurs en présentiel et en visio, perfectionnement pédagogique, coaching professionnel et accompagnement des équipes de formation.'),
('>Prise de parole</a>','>Coaching professionnel</a>'),
('Votre expertise mérite d’être <em>transmise.</em>','Développer les compétences. <em>Révéler le potentiel.</em>'),
('ORIZEON forme celles et ceux qui forment. Développez une pédagogie claire, concrète et humaine, en présentiel comme en visioconférence.','ORIZEON associe formation de formateurs et coaching professionnel pour transformer les compétences pédagogiques en pratiques concrètes, en présentiel et en visioconférence.'),
('7 h de coaching oral incluses','Coaching professionnel intégré'),
('Prendre la parole avec plus d’aisance.','Mobiliser ses ressources pour atteindre un objectif professionnel.'),
('Vous transmettez déjà. Nous vous aidons à mieux transmettre.','Devenir formateur ou faire progresser ses pratiques pédagogiques.'),
('Professionnalisez vos intervenants, harmonisez les pratiques et documentez leur progression.','Renforcez les compétences de vos équipes : observation, formation pédagogique, coaching et suivi des progrès selon vos besoins.'),
('Un socle pédagogique commun, des applications métier et une journée complète de coaching incluse.','Un socle pédagogique commun, des applications métier et un accompagnement orienté vers la mise en pratique.'),
('Oser prendre la parole.','Développer les compétences. Mobiliser les ressources.'),
('La maîtrise d’un sujet ne suffit pas toujours pour être à l’aise devant un public. Une journée dédiée à la timidité, à la posture et à la prise de parole complète chaque formation.','Sylvain Poully développe les compétences pédagogiques. Martine Coudray accompagne la personne vers ses objectifs professionnels : identifier les freins, mobiliser ses ressources et expérimenter des solutions. Le coaching collectif et individuel peut être combiné selon le parcours. Le coaching ne constitue pas un traitement psychologique.'),
('01 · S’exprimer avec clarté','01 · Clarifier'),('Construire un message et l’adapter à l’auditoire.','Définir un objectif professionnel concret.'),('02 · Prendre sa place','02 · Mobiliser'),('Travailler la voix, les silences, le regard et le trac.','Identifier les obstacles et les ressources disponibles.'),('Présenter, recevoir un retour bienveillant et recommencer.','Choisir des actions, expérimenter et consolider les progrès.'),
('une journée complète de coaching prise de parole de 7 heures','un module de coaching professionnel de 7 heures'),('Le coaching oral est-il facultatif ?','Le coaching professionnel est-il facultatif ?'),
('Une formation individuelle ou une équipe à accompagner ? Échangeons sur vos objectifs et les modalités les plus adaptées.','Vous débutez, vous souhaitez perfectionner votre pédagogie ou accompagner une équipe de formateurs ? Construisons un parcours adapté à vos objectifs.')]
missing=[a for a,b in pairs if a not in s]
if missing:
    print('Version differente ou deja modifiee. Aucun fichier modifie.'); print('\n'.join(missing)); sys.exit(1)
for a,b in pairs:s=s.replace(a,b)
backup=p.with_suffix('.html.bak'); backup.write_bytes(p.read_bytes())
p.write_text(s,encoding='utf-8')
print('Accueil modifie : public/index.html. Sauvegarde : public/index.html.bak (ne pas publier).')
