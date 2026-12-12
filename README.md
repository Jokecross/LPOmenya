# Omenya Academy — page de vente

Page statique sans build (HTML + CSS + JS), sur le modèle de nos pages clients.

- `index.html` — la page ; `merci.html` — confirmation et réservation de l'appel ; `legal.html` — mentions
- `reglages.js` — entrée gratuite ou payante, Supabase, vidéo, témoignages, pixels : **tout ce qui se règle est là**
- `omenya.css` — charte claire (fond blanc, cartes gris clair, bleu #0055FF en seul accent, Geist + Geist Mono en local), inspirée des templates Menoa et Bungee
- `page.js` / `merci.js` — comportement

Parcours : bouton → fenêtre (prénom, e-mail, WhatsApp, case) → lead enregistré dans Supabase →
`merci.html?lead=…`, où la personne réserve son appel (fonctions `rdv_etat`, `rdv_calendrier`,
`rdv_reserver` de la base du CRM). Avec un plan Whop réglé, le paiement s'intercale avant merci.

Aperçu : `python3 -m http.server 8270 --bind 127.0.0.1` puis http://127.0.0.1:8270

Ce qu'il reste à fournir : `../A-COMPLETER.md`.
