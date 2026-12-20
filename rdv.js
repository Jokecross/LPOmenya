/* ============================================================
   Omenya Academy — page de réservation (/rdv)
   Un lien à partager : la personne choisit son créneau, laisse ses
   coordonnées, et l'appel tombe dans le calendrier du sales « sous
   calendrier » (onglet Rendez-vous du CRM). Les créneaux viennent de
   ses dispos (rdv_calendrier) ; rdv_prendre crée le lead et réserve
   en une seule fois. Réglages : reglages.js.
   Sources : /rdv?ref=insta ou /rdv/insta. Sans rien : « rdv ».
   ============================================================ */
(function(){
  'use strict';
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function uuid(){
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){ var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }

  /* ---------- Pixel Meta (seulement s'il est renseigné) ---------- */
  if (PIXELS.meta){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXELS.meta); fbq('track', 'PageView');
  }

  /* ---------- Suivi : ref + UTM gardés 30 jours (même clé que la page de vente) ---------- */
  var CLES = ['ref','utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  var suivi = {};
  try {
    var qs = new URLSearchParams(location.search), garde = JSON.parse(localStorage.getItem('omenya_suivi') || 'null');
    if (garde && garde.t > Date.now() - 30 * 864e5) suivi = garde.v || {};
    var neuf = false;
    CLES.forEach(function(k){ var v = qs.get(k); if (v){ suivi[k] = v.slice(0, 120); neuf = true; } });
    var court = location.pathname.match(/^\/rdv\/([A-Za-z0-9_-]{1,40})\/?$/i);
    if (!qs.get('ref') && court){ suivi.ref = court[1].toLowerCase(); delete suivi.utm_source; neuf = true; }
    if (neuf) localStorage.setItem('omenya_suivi', JSON.stringify({ t: Date.now(), v: suivi }));
  } catch(e){}
  // Sans lien de source, la réservation compte sous « rdv » dans l'onglet Sources.
  var envoiSuivi = {}; CLES.forEach(function(k){ envoiSuivi[k] = suivi[k] || null; });
  if (!envoiSuivi.ref && !envoiSuivi.utm_source) envoiSuivi.ref = 'rdv';

  /* ---------- Compteur de visites (onglet Sources du CRM) ---------- */
  (function(){
    if (!SUPABASE_URL || navigator.webdriver || /Headless/.test(navigator.userAgent)) return;
    if (/^(localhost|127\.)/.test(location.hostname)) return;
    var id;
    try { id = localStorage.getItem('visiteur'); if (!id){ id = uuid(); localStorage.setItem('visiteur', id); } } catch(e){ id = uuid(); }
    fetch(SUPABASE_URL + '/rest/v1/rpc/visite_compter', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY },
      body: JSON.stringify({ p_visiteur: id, p_origine: envoiSuivi.utm_source || envoiSuivi.ref })
    }).catch(function(){});
  })();

  /* ---------- Le formulaire ---------- */
  var form = $('#resa-choix'), fait = $('#resa-fait'), jours = $('#resa-jours'), heures = $('#resa-heures');
  var btnOk = $('#resa-ok'), msg = $('#resa-msg'), coord = $('#rdv-coord');
  var fPrenom = $('#f-prenom'), fEmail = $('#f-email'), fTel = $('#f-tel'), fInd = $('#f-indicatif'), fAide = $('#f-indicatif-aide'), fOk = $('#f-confirme');

  var PAYS = [
    ['CA','Canada','1'],['FR','France','33'],['BE','Belgique','32'],['CH','Suisse','41'],['LU','Luxembourg','352'],['MC','Monaco','377'],
    ['MA','Maroc','212'],['DZ','Algérie','213'],['TN','Tunisie','216'],['SN','Sénégal','221'],
    ['CI',"Côte d'Ivoire",'225'],['CM','Cameroun','237'],['RE','Réunion','262'],['GP','Guadeloupe','590'],
    ['MQ','Martinique','596'],['GF','Guyane','594'],['ES','Espagne','34'],['IT','Italie','39'],['DE','Allemagne','49'],
    ['PT','Portugal','351'],['NL','Pays-Bas','31'],['GB','Royaume-Uni','44'],['US','États-Unis','1']
  ];
  var tz = 'Europe/Paris';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch(e){}
  fInd.innerHTML = PAYS.map(function(p){ return '<option value="' + p[2] + '" data-c="' + p[0] + '" data-n="' + p[1] + '" aria-label="' + p[1] + ' +' + p[2] + '">' + p[0] + ' +' + p[2] + '</option>'; }).join('');
  function direIndicatif(){ var o = fInd.options[fInd.selectedIndex]; fAide.textContent = o.getAttribute('data-c') + ' ' + o.getAttribute('data-n') + ' · indicatif +' + o.value; }
  fInd.addEventListener('change', direIndicatif);
  (function(){
    var parTz = { 'Europe/Paris':'FR', 'Europe/Brussels':'BE', 'Europe/Zurich':'CH', 'Europe/Luxembourg':'LU', 'Europe/Monaco':'MC', 'Africa/Casablanca':'MA', 'Africa/Algiers':'DZ', 'Africa/Tunis':'TN',
      'Africa/Dakar':'SN', 'Africa/Abidjan':'CI', 'Africa/Douala':'CM', 'Indian/Reunion':'RE', 'America/Guadeloupe':'GP', 'America/Martinique':'MQ', 'America/Cayenne':'GF' };
    var code = parTz[tz] || 'CA';
    for (var i = 0; i < fInd.options.length; i++) if (fInd.options[i].getAttribute('data-c') === code){ fInd.selectedIndex = i; break; }
    direIndicatif();
  })();
  // Le zéro initial est gardé pour la Côte d'Ivoire et l'Italie.
  var ZERO_GARDE = ['225', '39'];
  function versE164(ind, brut){
    var c = String(brut).replace(/\D/g, '');
    if (ZERO_GARDE.indexOf(ind) === -1) c = c.replace(/^0+/, '');
    return c ? '+' + ind + c : '';
  }
  function marquer(el, mauvais){ var c = el.closest('.champ'); if (c) c.classList.toggle('invalide', mauvais); return !mauvais; }
  [fPrenom, fEmail, fTel].forEach(function(el){ el.addEventListener('input', function(){ marquer(el, false); }); });
  fOk.addEventListener('change', function(){ marquer(fOk, false); });

  /* ---------- Les créneaux ---------- */
  function fmt(d, o){ return new Intl.DateTimeFormat('fr-FR', Object.assign({ timeZone: tz }, o)).format(d); }
  function cleJour(d){ return fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }); }
  function heure(d){ return fmt(d, { hour: '2-digit', minute: '2-digit' }).replace(/^0/, '').replace(':', ' h '); }
  function majuscule(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function dire(t, erreur){ msg.textContent = t || ''; msg.classList.toggle('err', !!erreur); }

  function rpc(nom, corps){
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + nom, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY },
      body: JSON.stringify(corps || {})
    }).then(function(r){
      return r.json().catch(function(){ return null; }).then(function(j){
        if (!r.ok) throw new Error((j && j.message) || 'Erreur ' + r.status);
        return j;
      });
    });
  }

  var duree = 30, choisi = null, envoi = false, idLead = uuid();

  function montrerFait(debut, prenom, id){
    var d = new Date(debut), f = new Date(d.getTime() + duree * 60000);
    $('#statut').className = 'pilule ok'; $('#statut').textContent = 'Appel réservé';
    $('#rdv-titre').innerHTML = 'C\'est réservé. <span class="i">À très vite.</span>';
    $('#rdv-intro').textContent = 'C\'est noté. On t\'appelle sur WhatsApp à l\'heure prévue.';
    $('#resa-quand').textContent = majuscule(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })) + ' à ' + heure(d);
    $('#resa-avec').textContent = (prenom ? 'Avec ' + prenom + ', de l\'équipe Omenya Academy' : 'Avec un membre de l\'équipe Omenya Academy') + ' · ' + duree + ' min · à ton heure locale';
    var z = function(x){ return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var titre = 'Appel de lancement · Omenya Academy', texte = 'L\'équipe Omenya Academy t\'appelle sur le numéro WhatsApp que tu as donné. Garde ton téléphone près de toi.';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Omenya Academy//Appel//FR', 'BEGIN:VEVENT',
      'UID:appel-' + id + '@omenya-academy', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(d), 'DTEND:' + z(f),
      'SUMMARY:' + titre, 'DESCRIPTION:' + texte,
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:' + titre, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('#resa-ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    $('#resa-google').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(titre)
      + '&dates=' + z(d) + '/' + z(f) + '&details=' + encodeURIComponent(texte);
    form.hidden = true; fait.hidden = false;
  }

  function libelleBouton(){
    $('span', btnOk).textContent = choisi ? 'Réserver ' + fmt(choisi, { weekday: 'short', day: 'numeric' }) + ' à ' + heure(choisi) : 'Choisis un créneau';
    btnOk.disabled = !choisi || envoi;
  }

  function dessinerHeures(liste){
    heures.innerHTML = '';
    liste.forEach(function(d){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'resa-heure'; b.textContent = fmt(d, { hour: '2-digit', minute: '2-digit' });
      b.setAttribute('aria-pressed', choisi && choisi.getTime() === d.getTime() ? 'true' : 'false');
      b.addEventListener('click', function(){
        choisi = d;
        $$('.resa-heure', heures).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        libelleBouton(); dire('');
      });
      heures.appendChild(b);
    });
  }

  function chargerCreneaux(){
    dire('Chargement des créneaux…');
    return rpc('rdv_calendrier').then(function(c){
      duree = (c && c.duree) || duree; $('#resa-duree').textContent = duree;
      var liste = ((c && c.creneaux) || []).map(function(t){ return new Date(t); });
      jours.innerHTML = ''; heures.innerHTML = ''; choisi = null; libelleBouton();
      if (!liste.length){
        jours.hidden = heures.hidden = btnOk.hidden = coord.hidden = true; $('#resa-tz').textContent = '';
        dire('Aucun créneau libre pour le moment. Reviens un peu plus tard : de nouveaux créneaux s\'ouvrent chaque semaine.');
        return;
      }
      jours.hidden = heures.hidden = btnOk.hidden = coord.hidden = false;
      var parJour = {}, ordre = [];
      liste.forEach(function(d){ var k = cleJour(d); if (!parJour[k]){ parJour[k] = []; ordre.push(k); } parJour[k].push(d); });
      ordre.forEach(function(k, i){
        var d0 = parJour[k][0], b = document.createElement('button');
        b.type = 'button'; b.className = 'resa-jour'; b.setAttribute('role', 'tab');
        b.innerHTML = '<small>' + fmt(d0, { weekday: 'short' }).replace('.', '') + '</small><b>' + fmt(d0, { day: 'numeric' }) + '</b><small>' + fmt(d0, { month: 'short' }).replace('.', '') + '</small>';
        b.addEventListener('click', function(){
          $$('.resa-jour', jours).forEach(function(x){ x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
          dessinerHeures(parJour[k]);
        });
        b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        jours.appendChild(b);
      });
      dessinerHeures(parJour[ordre[0]]);
      $('#resa-tz').textContent = 'Heures affichées à ton heure locale (' + tz.replace(/_/g, ' ') + ').';
      dire('');
    }).catch(function(){ dire('Impossible de charger les créneaux. Recharge la page dans un instant.', true); });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!choisi || envoi) return;
    var prenom = fPrenom.value.trim(), email = fEmail.value.trim(), chiffres = fTel.value.replace(/\D/g, '');
    var ok = marquer(fPrenom, prenom.length < 2);
    ok = marquer(fEmail, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) && ok;
    ok = marquer(fTel, chiffres.length < 8 || chiffres.length > 15) && ok;
    ok = marquer(fOk, !fOk.checked) && ok;
    if (!ok){ var f = $('.champ.invalide input', form); if (f) f.focus(); dire('Complète tes coordonnées pour réserver.', true); return; }

    envoi = true; libelleBouton(); dire('Réservation en cours…');
    rpc('rdv_prendre', {
      p_id: idLead, p_prenom: prenom, p_email: email, p_tel: versE164(fInd.value, fTel.value),
      p_debut: choisi.toISOString(), p_page: location.href.slice(0, 300), p_suivi: envoiSuivi
    }).then(function(r){
      duree = r.duree || duree;
      try { sessionStorage.setItem('omenya_rdv', JSON.stringify({ lead: idLead, debut: r.debut, prenom: r.prenom, duree: duree })); } catch(x){}
      try { if (window.fbq){ fbq('track', 'Lead', {}, { eventID: 'lead-' + idLead }); fbq('track', 'Schedule', {}, { eventID: 'rdv-' + idLead }); } } catch(x){}
      montrerFait(r.debut, r.prenom, idLead);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function(err){
      envoi = false; idLead = uuid();
      var texte = /Failed to fetch|NetworkError|Load failed/i.test(err.message) ? 'La réservation n\'a pas abouti. Vérifie ta connexion et réessaie.' : err.message;
      if (/créneau/i.test(texte)) chargerCreneaux().then(function(){ dire(texte, true); });
      else { libelleBouton(); dire(texte, true); }
    });
  });

  /* ---------- Démarrage : un appel déjà réservé dans cet onglet reste affiché ---------- */
  var deja = null;
  try { deja = JSON.parse(sessionStorage.getItem('omenya_rdv') || 'null'); } catch(e){}
  if (deja && deja.debut && new Date(deja.debut) > new Date(Date.now() - 3600000)){ duree = deja.duree || duree; montrerFait(deja.debut, deja.prenom, deja.lead); }
  else if (SUPABASE_URL && SUPABASE_ANON_KEY) chargerCreneaux();
  else dire('La réservation n\'est pas encore branchée.', true);
})();
