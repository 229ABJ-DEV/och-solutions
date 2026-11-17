/* ==========================================================================
   OCH SOLUTIONS — Promo Référencement local
   Fichier isolé. Il ne fait rien sur les liens qui n'ont pas l'attribut
   data-promo, donc aucune autre page ou fonction du site n'est touchée.

   Deux popups :
     data-promo="intro"  → popup d'accueil de la promo (CTA : "Profitez-en maintenant")
     data-promo="offre"  → popup du service à 449 $ au lieu de 499 $
     data-promo="offre-avis" → popup du service à 549 $ au lieu de 599 $
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FLAG_PREFIX = 'och-promo-ferme-';

  /* ---------- Mémoire de session : si le visiteur ferme le popup, on ne
     lui impose pas de le revoir à chaque clic pendant sa visite. ---------- */
  function dejaFerme(type) {
    try { return window.sessionStorage.getItem(FLAG_PREFIX + type) === '1'; } catch (e) { return false; }
  }
  function marquerFerme(type) {
    try { window.sessionStorage.setItem(FLAG_PREFIX + type, '1'); } catch (e) { /* stockage indisponible : on ignore */ }
  }

  /* ---------- Cadeau (SVG dessiné sur mesure, aux couleurs de la marque) ---------- */
  function cadeauSVG() {
    return [
      '<svg class="promo-gift" viewBox="0 0 120 120" aria-hidden="true" focusable="false">',
      '  <defs>',
      '    <radialGradient id="pgGlow" cx="50%" cy="50%" r="50%">',
      '      <stop offset="0%" stop-color="#C7A45A" stop-opacity="0.5"/>',
      '      <stop offset="100%" stop-color="#C7A45A" stop-opacity="0"/>',
      '    </radialGradient>',
      '    <linearGradient id="pgOr" x1="0" y1="0" x2="1" y2="1">',
      '      <stop offset="0%" stop-color="#EBD9A4"/>',
      '      <stop offset="100%" stop-color="#C7A45A"/>',
      '    </linearGradient>',
      '  </defs>',
      '  <circle cx="60" cy="62" r="57" fill="url(#pgGlow)"/>',
      '  <g class="rays" stroke="#EBD9A4" stroke-width="1.7" stroke-linecap="round">',
      '    <line x1="60" y1="20" x2="60" y2="6"/>',
      '    <line x1="75" y1="24" x2="82" y2="12"/>',
      '    <line x1="45" y1="24" x2="38" y2="12"/>',
      '    <line x1="86" y1="35" x2="98" y2="28"/>',
      '    <line x1="34" y1="35" x2="22" y2="28"/>',
      '  </g>',
      '  <ellipse cx="60" cy="112" rx="34" ry="3.5" fill="#000" opacity="0.4"/>',
      '  <rect x="26" y="58" width="68" height="50" rx="3" fill="#0d0f0d" stroke="url(#pgOr)" stroke-width="2"/>',
      '  <rect x="54" y="58" width="12" height="50" fill="url(#pgOr)"/>',
      '  <g class="lid">',
      '    <rect x="20" y="42" width="80" height="18" rx="3" fill="#0d0f0d" stroke="url(#pgOr)" stroke-width="2"/>',
      '    <rect x="54" y="42" width="12" height="18" fill="url(#pgOr)"/>',
      '    <path d="M60 42 C46 14 22 24 40 42" fill="none" stroke="url(#pgOr)" stroke-width="2.4" stroke-linecap="round"/>',
      '    <path d="M60 42 C74 14 98 24 80 42" fill="none" stroke="url(#pgOr)" stroke-width="2.4" stroke-linecap="round"/>',
      '    <circle cx="60" cy="41" r="5" fill="url(#pgOr)"/>',
      '  </g>',
      '  <g transform="translate(16 30) scale(1.2)"><path class="spark s1" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#EBD9A4"/></g>',
      '  <g transform="translate(105 26) scale(0.9)"><path class="spark s2" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#F5F1E8"/></g>',
      '  <g transform="translate(22 92) scale(0.8)"><path class="spark s3" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#4D9B72"/></g>',
      '  <g transform="translate(101 90) scale(1.1)"><path class="spark s4" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#EBD9A4"/></g>',
      '</svg>'
    ].join('\n');
  }

  /* ---------- Popup de prix : même design pour chaque service en promo ---------- */
  function offre(service, prix, ancien) {
    return {
      html: [
        '<p class="promo-kicker">PROMO EN COURS</p>',
        '<p class="promo-service">' + service + '</p>',
        '<h3 id="promo-titre" class="promo-intro-prix">Obtenez ce service \u00e0</h3>',
        '<p class="promo-prix">' + prix + ' <small>CAD / an</small></p>',
        '<p class="promo-ancien">au lieu de <s>' + ancien + '</s> par an</p>',
        '<p class="promo-taxes">+ taxes</p>'
      ].join('\n'),
      cta: 'Profiter de l\u2019offre'
    };
  }

  /* ---------- Contenu des popups ---------- */
  var CONTENU = {
    intro: {
      html: [
        '<p class="promo-kicker">PROMO EN COURS</p>',
        '<h3 id="promo-titre">Une offre spéciale vous attend</h3>',
        '<p class="promo-texte">Une promotion est en cours sur nos services de référencement local. Profitez-en dès maintenant pour être trouvé plus facilement par vos clients.</p>'
      ].join('\n'),
      cta: 'Profitez-en maintenant'
    },
    'offre': offre('Gestion du profil Google', '449 $', '499 $'),
    'offre-avis': offre('Gestion du profil &amp; des avis Google', '549 $', '599 $')
  };

  /* ---------- Feu d'artifice + pluie de confettis (canvas, sans librairie) ---------- */
  function feuDArtifice(canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth;
    var H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var COULEURS = ['#C7A45A', '#C7A45A', '#EBD9A4', '#F5F1E8', '#4D9B72'];
    function couleur() { return COULEURS[Math.floor(Math.random() * COULEURS.length)]; }

    var etincelles = [];
    var fusees = [];
    var confettis = [];
    var lancements = [0, 380, 780, 1200, 1650];
    var prochain = 0;
    var debut = performance.now();
    var dernier = debut;
    var arrete = false;
    var rafId = 0;

    for (var i = 0; i < 70; i++) {
      confettis.push({
        t0: Math.random() * 2600,
        actif: false,
        x: Math.random() * W,
        y: -12,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3,
        vy: 1.6 + Math.random() * 2,
        balance: 0.5 + Math.random() * 1.1,
        phase: Math.random() * 6.28,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.25,
        c: couleur()
      });
    }

    function lancerFusee() {
      var sx = W * (0.3 + Math.random() * 0.4);
      fusees.push({
        sx: sx, sy: H + 10,
        tx: W * (0.14 + Math.random() * 0.72),
        ty: H * (0.1 + Math.random() * 0.3),
        px: sx, py: H + 10,
        t: 0, duree: 34,
        c: couleur()
      });
    }

    function exploser(x, y, c) {
      var n = 58;
      for (var k = 0; k < n; k++) {
        var angle = (k / n) * Math.PI * 2 + Math.random() * 0.2;
        var vitesse = 1.4 + Math.random() * 4.2;
        etincelles.push({
          x: x, y: y, px: x, py: y,
          vx: Math.cos(angle) * vitesse,
          vy: Math.sin(angle) * vitesse,
          vie: 0,
          max: 58 + Math.random() * 40,
          taille: 1.3 + Math.random() * 1.4,
          c: Math.random() < 0.28 ? couleur() : c
        });
      }
    }

    function boucle(now) {
      if (arrete) return;
      var dt = Math.min((now - dernier) / 16.667, 2.5);
      dernier = now;
      var ecoule = now - debut;

      ctx.clearRect(0, 0, W, H);

      while (prochain < lancements.length && ecoule >= lancements[prochain]) {
        lancerFusee();
        prochain++;
      }

      /* Fusées */
      ctx.globalCompositeOperation = 'source-over';
      for (var f = fusees.length - 1; f >= 0; f--) {
        var fu = fusees[f];
        fu.t += dt;
        var p = Math.min(fu.t / fu.duree, 1);
        var e = 1 - Math.pow(1 - p, 3);
        var nx = fu.sx + (fu.tx - fu.sx) * e;
        var ny = fu.sy + (fu.ty - fu.sy) * e;
        ctx.strokeStyle = 'rgba(245,241,232,0.85)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(fu.px, fu.py); ctx.lineTo(nx, ny); ctx.stroke();
        fu.px = nx; fu.py = ny;
        if (p >= 1) { exploser(fu.tx, fu.ty, fu.c); fusees.splice(f, 1); }
      }

      /* Étincelles */
      ctx.globalCompositeOperation = 'lighter';
      for (var s = etincelles.length - 1; s >= 0; s--) {
        var et = etincelles[s];
        et.vx *= Math.pow(0.968, dt);
        et.vy = et.vy * Math.pow(0.968, dt) + 0.045 * dt;
        et.px = et.x; et.py = et.y;
        et.x += et.vx * dt; et.y += et.vy * dt;
        et.vie += dt;
        var a = 1 - et.vie / et.max;
        if (a <= 0) { etincelles.splice(s, 1); continue; }
        ctx.globalAlpha = Math.pow(a, 1.2);
        ctx.strokeStyle = et.c;
        ctx.lineWidth = et.taille;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(et.px, et.py); ctx.lineTo(et.x, et.y); ctx.stroke();
      }

      /* Confettis */
      ctx.globalCompositeOperation = 'source-over';
      var restants = 0;
      for (var q = 0; q < confettis.length; q++) {
        var cf = confettis[q];
        if (cf.y > H + 20) continue;
        restants++;
        if (!cf.actif) {
          if (ecoule < cf.t0) continue;
          cf.actif = true;
        }
        cf.phase += 0.06 * dt;
        cf.x += Math.sin(cf.phase) * cf.balance * dt;
        cf.y += cf.vy * dt;
        cf.rot += cf.vr * dt;
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.fillStyle = cf.c;
        ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      var fini = prochain >= lancements.length && !fusees.length && !etincelles.length && !restants;
      if (fini || ecoule > 6000) { arreter(); return; }
      rafId = window.requestAnimationFrame(boucle);
    }

    function arreter() {
      arrete = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, W, H);
    }

    rafId = window.requestAnimationFrame(boucle);
    return arreter;
  }

  /* ---------- Ouverture / fermeture d'un popup ---------- */
  var popupOuvert = false;

  function ouvrir(type, href) {
    var def = CONTENU[type];
    if (!def) { window.location.href = href; return; }
    if (popupOuvert) return;
    popupOuvert = true;

    var elementFocus = document.activeElement;
    var overflowAvant = document.body.style.overflow;

    var overlay = document.createElement('div');
    overlay.className = 'promo-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'promo-titre');
    overlay.innerHTML = [
      '<div class="promo-backdrop" data-promo-close></div>',
      '<canvas class="promo-fx" aria-hidden="true"></canvas>',
      '<div class="promo-card">',
      '  <button type="button" class="promo-close" aria-label="Fermer" data-promo-close><span></span><span></span></button>',
      cadeauSVG(),
      def.html,
      '  <div class="promo-actions">',
      '    <a class="btn btn-or" href="' + href + '" data-promo-cta>' + def.cta + ' <span class="fleche">\u2192</span></a>',
      '    <button type="button" class="promo-plus-tard" data-promo-close>Peut-\u00eatre plus tard</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    var arreterFx = null;
    var canvas = overlay.querySelector('.promo-fx');
    if (reduceMotion) {
      canvas.parentNode.removeChild(canvas);
    } else {
      arreterFx = feuDArtifice(canvas);
    }

    void overlay.offsetWidth;
    overlay.classList.add('is-open');

    var cta = overlay.querySelector('[data-promo-cta]');
    if (cta && cta.focus) { try { cta.focus({ preventScroll: true }); } catch (e) { cta.focus(); } }

    function fermer() {
      document.removeEventListener('keydown', auClavier, true);
      overlay.classList.add('is-closing');
      if (arreterFx) arreterFx();
      marquerFerme(type);
      window.setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        document.body.style.overflow = overflowAvant;
        popupOuvert = false;
        if (elementFocus && elementFocus.focus) { try { elementFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      }, 220);
    }

    function auClavier(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); fermer(); return; }
      if (ev.key !== 'Tab') return;
      var focusables = overlay.querySelectorAll('a[href], button:not([disabled])');
      if (!focusables.length) return;
      var premier = focusables[0];
      var dernierEl = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === premier) { ev.preventDefault(); dernierEl.focus(); }
      else if (!ev.shiftKey && document.activeElement === dernierEl) { ev.preventDefault(); premier.focus(); }
    }

    overlay.addEventListener('click', function (ev) {
      var cible = ev.target;
      while (cible && cible !== overlay) {
        if (cible.hasAttribute && cible.hasAttribute('data-promo-close')) { fermer(); return; }
        cible = cible.parentNode;
      }
    });
    document.addEventListener('keydown', auClavier, true);
  }

  /* ---------- Interception des liens marqués data-promo ---------- */
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var lien = ev.target.closest ? ev.target.closest('a[data-promo]') : null;
    if (!lien) return;
    var type = lien.getAttribute('data-promo');
    if (dejaFerme(type)) return;
    ev.preventDefault();
    ouvrir(type, lien.href);
  });
})();
