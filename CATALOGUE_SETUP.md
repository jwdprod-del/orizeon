# Activation du téléchargement automatique du catalogue PDF

Le site dispose d'une API serveur /api/catalogue ; aucune clé n'est stockée dans les fichiers publics.

Dans Vercel > Settings > Environment Variables (Production), configurer :
- TURNSTILE_SITE_KEY : clé publique Cloudflare Turnstile, widget autorisé pour orizeon.fr et www.orizeon.fr.
- TURNSTILE_SECRET_KEY : clé secrète du widget.
- RESEND_API_KEY : clé de service d'envoi de courriels.
- CONTACT_FROM : adresse expéditrice autorisée / domaine vérifié dans Resend.
- CONTACT_TO : orizeon@diaghunter.com.
- CATALOGUE_ENABLED : true uniquement après validation des prestataires, de la conservation et du test de bout en bout.

Redéployer. Tester une demande réelle avant de communiquer sur le téléchargement. Les demandes sont reçues par mail, avec le choix séparé de prospection ; prévoir suppression après la durée validée. En échec, aucune réussite n'est simulée et le prospect peut demander le PDF par e-mail.

Le catalogue public ne contient pas les supports de cours privés. Les PDF individuels sont accessibles librement. Le catalogue complet est remis par l'API après validation CAPTCHA et envoi réussi.

Les 2 tests d'orientation s'exécutent localement dans le navigateur sans transmission des réponses. Ils ne sont pas des instruments psychométriques validés.

Les tarifs restent indicatifs et soumis à devis ; les montants intra sont une proposition commerciale à valider. Les tarifs et horaires doivent être harmonisés dans config.json, fichiers HTML et PDF lorsqu'une décision commerciale est prise. Les nouveaux programmes de posture sont issus des cinq dossiers de Martine. Les entretiens individuels de suivi sont distincts des heures en salle ; durée indicative interne 45 minutes, à confirmer avec les animateurs. Les ateliers ciblés privilégient la pédagogie.

Le build Vercel utilise indexation.mjs (production éditoriale). Les anciens scripts Python ne doivent pas être exécutés sans révision car ils correspondent à une architecture antérieure. La publication contractuelle reste suspendue (published=false) ; les demandes par mail et les pages éditoriales restent disponibles. La CSP est initialement en mode Report-Only pour éviter une rupture du CAPTCHA ou des services d'audience ; la durcir après test réel.
