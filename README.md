# ORIZEON — site Vercel / GitHub

Projet source autonome. Version de préparation : `published: false`, formulaires bloqués, balise noindex et robots.txt bloquant l'indexation. Ne pas supprimer ces protections avant validation. Domaine principal : https://orizeon.fr.

## Visualiser
Python 3 : `python3 build.py`, puis `python3 -m http.server 8000 --directory public`. Le dossier public contient les 37 pages HTML statiques prêtes à servir. Le menu, les filtres de dates et la préremplissage des formulaires fonctionnent sans dépendance. Préinscription : demande sans paiement ni confirmation automatique. Le formulaire ne prend pas de réservation définitive : la capacité réelle et les modalités sont vérifiées par l'administration avant contractualisation.

## Déploiement prévu
1. Créer le dépôt GitHub et pousser **le contenu de ce dossier** à la racine.
2. Importer le dépôt dans Vercel (Framework Other, build python3 build.py, output public), vérifier que Python3 est disponible dans l'environnement de build ; sinon désactiver la commande de build et déployer le dossier public déjà généré.
3. Déployer une prévisualisation protégée, pas de publication publique en l'état.
4. Créer une base Supabase dédiée (région UE à choisir), exécuter supabase/schema.sql dans son SQL editor. Les demandes sont consultées dans le dashboard (table orizeon_requests), pas de données publiques. Configurer un mécanisme de purge effectif et un contrôle de spam supplémentaire avant lancement commercial. Les demandes enregistrées même en cas d'échec de notification restent consultables ; vérifier notification_status.
5. Créer/configurer un service d'envoi de courriels Resend et authentifier son domaine d'expédition. Renseigner toutes les variables de .env.example dans Vercel (jamais dans GitHub). CONTACT_TO = adresse fournie par Sylvain ; CONTACT_FROM = expéditeur vérifié. Les coûts, régions, conditions contractuelles et éventuels transferts doivent être validés. Tester les deux formulaires avec des données de test sur une préversion isolée, sans accepter publiquement de demandes.
6. Avant activation, compléter config.json : adresse contact, forme, capital, SIREN, RCS, siège, TVA, NDA actif, préfecture compétente, coordonnées d'hébergement, médiateur, contact RGPD, durées de conservation, identité et accord de la coach. Vérifier la dénomination juridique et les droits de marque. Valider les mentions légales, CGV y compris clauses B2B/B2C, rétractation et formulaire de rétractation contractuel, règlement intérieur, documents contractuels, données et sous-traitants.
7. Valider chaque prix et chaque calendrier : le coaching **7 h supplémentaires** est inclus dans les tarifs précédemment proposés, à recalculer selon le coût réel de sous-traitance. Les ateliers courts sont également concernés conformément à la demande : vérifier impérativement leur marge. Si une date est confirmée, active:true ; les dates prévisionnelles peuvent être demandées mais ne valent pas une réservation. Les lieux et les horaires sont connus avant engagement. Supprimer les dates passées dans config.json.
8. Références fournies verbalement par le fondateur ; confirmer orthographes, réalité des missions, autorisation si nécessaire. Avis : ajouter dans testimonials uniquement des citations authentiques approuvées, ex. {"quote":"citation exacte","role":"Formateur technique","context":"Formation présentielle, année","approved":true}. Aucune fausse identité ni note inventée. Présenter les vrais justificatifs/attestations de Sylvain et la coach après accord. 
9. Après validation, mettre published:true puis régénérer. Vérifier toutes les pages et deux demandes réelles, les notifications, les protections contre abus et les réceptions en base. Les pages légales restent noindex mais accessibles. Paramétrer le domaine dans Vercel, appliquer les enregistrements DNS fournis précisément par Vercel chez IONOS, préserver MX et autres entrées e-mail ; vérifier HTTPS et redirection www vers canonical. Ne pas modifier le DNS avant confirmation de la configuration exacte.
10. Créer/valider la propriété Search Console, soumettre sitemap.xml, surveiller indexation, erreurs et impressions. Mettre à jour régulièrement les contenus d'expertise.

## SEO et GEO
HTML prérendu, pages aux URL sémantiques, titres/description/canonical par page, données Organization / WebPage / Course, sitemap.xml, robots.txt, llms.txt informatif (pas une garantie de visibilité), maillage interne, FAQ visible. Aucune promesse de classement. Le contenu doit rester précis, actualisé et vérifié par des spécialistes. Le logo provisoire est original ; image illustrative générée, ne représente pas de vrais apprenants.

## Données de référence / sources de validation
- https://entreprendre.service-public.gouv.fr/vosdroits/F23455
- https://entreprendre.service-public.gouv.fr/vosdroits/F33527
- https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000006178215
- https://www.cnil.fr/fr/exemples-de-formulaire-de-collecte-de-donnees-caractere-personnel
- https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

## Version de lancement – 21 décembre 2026
Le site est publiable pour consultation sur Vercel, mais `published:false` maintient l’indexation et l’API de collecte désactivées tant que les informations réglementaires et services de réception ne sont pas finalisés. Le formulaire de contact/préinscription prépare un courriel vers orizeon@diaghunter.com dans la messagerie du client ; le client doit effectivement l’envoyer. Aucun versement, réservation ferme ou stockage automatique. La session du 22, 25 et 26 janvier 2027 est prévisionnelle (formateur occasionnel, 14 h + 7 h coaching ; modalité selon les inscriptions). Portraits SP et MC à remplacer par des photos autorisées.
Le build Vercel sert les pages statiques précompilées ; exécuter `python3 build.py` puis committer les fichiers public régénérés après chaque modification du contenu.
