/* ============================================================
   RÉGLAGES — Omenya Academy. Tout ce qui reste à brancher est ici.
   Lu par index.html (la page), merci.html (la confirmation) et legal.html.
   ============================================================ */

/* L'entrée est GRATUITE par défaut : le formulaire enregistre le lead puis
   envoie sur merci.html, où la personne réserve son appel.
   Pour une entrée payante (comme L'Institut Digital) : renseigner le plan
   Whop et le prix. La fenêtre affiche alors le paiement avant merci.html.
   [À DÉCIDER avec Martin : gratuit ou payant, et à quel prix] */
var WHOP_PLAN_ID = '';
var PRIX = '0 $';
/* Prix barré affiché au-dessus du prix dans le bloc de l'offre. Laisser '' pour ne rien barrer. */
var PRIX_BARRE = '3 500 $';

/* Enregistrement des leads : table `leads` du projet Supabase du CRM Omenya.
   La clé anon est PUBLIQUE par conception (RLS : insertion seule).
   Jamais la clé service_role ici. Vide = le lead n'est pas enregistré
   (la page marche quand même en démonstration) et la console le signale.
   Projet Supabase « omenya-academy » (créé le 12/12/2026). */
var SUPABASE_URL      = 'https://hlblgbdzkezvcxjvpkbk.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhsYmxnYmR6a2V6dmN4anZwa2JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMTYyMDAsImV4cCI6MjExMjY5MjIwMH0.1fjKcG-oRYcLaJ6JB0YN-hdt48QjFWCEHQ0LT60foQU';

/* Chaque lead part avec cette source. */
var SOURCE = 'omenya';

/* La vidéo de présentation et son image d'attente. Vide = la page affiche
   la maquette de boutique à la place. `verticale: true` pour un 9:16.
   Nouvelle vidéo = nouveau nom de fichier (cache de 7 jours).
   [À FOURNIR : vidéo d'Anthony] */
var VSL = { fichier: 'videos/vsl-omenya.mp4', affiche: 'videos/vsl-omenya.jpg', verticale: true };

/* Témoignages : la page d'origine n'en contenait aucun de récupérable
   (trois cadres vides). Vide = le bloc n'apparaît pas.
   Un témoignage = { texte, nom, detail, image } ou { video, affiche, nom, detail }.
   [À FOURNIR : témoignages réels, avec l'accord des élèves] */
var TEMOIGNAGES = [];

/* Pixels : vides = rien n'est chargé.
   Meta : PageView, Lead à l'inscription (InitiateCheckout / Purchase si payant).
   [À FOURNIR : ID du pixel Meta / TikTok] */
var PIXELS = { meta: '518342272244765', tiktok: '' };

/* Pages légales. [À FOURNIR : contenu de legal.html] */
var LIENS = { mentions: 'legal.html#mentions', cgv: 'legal.html#cgv', confidentialite: 'legal.html#confidentialite' };

/* Réservation d'un créneau sur merci.html. false (choix de Martin, 13/12/2026) :
   pas de calendrier, la page annonce « on t'appelle dans les 10 minutes » et le
   lead attend dans les Leads du jour du CRM. true = le calendrier des dispos revient. */
var RESERVATION = false;

/* Page de confirmation après l'inscription (ou le paiement). */
var URL_MERCI = 'merci.html';

/* Vidéo de bienvenue sur merci.html (MP4, 16:9 ou 9:16). Vide = bloc masqué.
   [À FOURNIR si souhaité] */
var VIDEO_MERCI = 'videos/confirmation-omenya.mp4';
