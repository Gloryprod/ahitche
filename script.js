// ============================================================
//  AHITCHÉ — SCRIPT.JS v2
//  Corrections : timing DOMContentLoaded, hamburger menu,
//  scroll progress, reveal observer, variables injection
// ============================================================

/* ---- CONFIG ---- */
const WA_NUMBER = "22998136635"; // Carlos : remplacer par numéro officiel

/* ---- DOM READY — tout est initialisé ici ---- */
document.addEventListener('DOMContentLoaded', () => {

  /* ---- SCROLL PROGRESS BAR ---- */
  const progressBar = document.getElementById('scrollProgress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  /* ---- NAVBAR SCROLL ---- */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const toggleNavbar = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    toggleNavbar(); // état initial
    window.addEventListener('scroll', toggleNavbar, { passive: true });
  }

  /* ---- HAMBURGER MENU ---- */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Fermer le menu au clic sur un lien
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Fermer au clic en dehors
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---- REVEAL ON SCROLL ---- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Délai progressif pour les éléments multiples dans le même viewport
        const siblings = entry.target.parentElement
          ? Array.from(entry.target.parentElement.querySelectorAll('[data-reveal]'))
          : [];
        const idx = siblings.indexOf(entry.target);
        const delay = idx >= 0 ? idx * 90 : 0;

        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

  /* ---- FORMULE CARDS STAGGER ---- */
  // FIX : appliqué après DOMContentLoaded, timing correct
  document.querySelectorAll('.formule-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 100}ms`;
  });

  /* ---- INJECTION VARIABLES DE LA SEMAINE ---- */
  renderVariables(revealObserver);

  /* ---- SMOOTH SCROLL ---- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navH = navbar ? navbar.offsetHeight : 70;
        const top = target.getBoundingClientRect().top + window.scrollY - navH - 8;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

}); // fin DOMContentLoaded

/* ---- VARIABLES DE LA SEMAINE ---- */
function renderVariables(observer) {
  const grid    = document.getElementById('variables-grid');
  const btnVars = document.getElementById('btn-variables');

  if (!grid) return;

  // Vérifier que variables.js est chargé
  if (typeof VARIABLES_SEMAINE === 'undefined') {
    grid.innerHTML = '<p class="variables-loading">Produits disponibles sur WhatsApp chaque lundi.</p>';
    return;
  }

  const { produits, messageWhatsApp } = VARIABLES_SEMAINE;

  if (!produits || produits.length === 0) {
    grid.innerHTML = '<p class="variables-loading">Aucun produit variable cette semaine.</p>';
    return;
  }

  grid.innerHTML = produits.map(p => `
    <div class="variable-card" data-reveal>
      <span class="variable-emoji" aria-hidden="true">${escapeHtml(p.emoji)}</span>
      <div class="variable-info">
        <span class="variable-nom">${escapeHtml(p.nom)}</span>
        <span class="variable-prix">${escapeHtml(p.prix)}</span>
      </div>
    </div>
  `).join('');

  // Re-observer les nouvelles cartes
  if (observer) {
    grid.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
  }

  // Mettre à jour le bouton CTA
  if (btnVars && messageWhatsApp) {
    btnVars.href   = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(messageWhatsApp)}`;
    btnVars.target = '_blank';
    btnVars.rel    = 'noopener noreferrer';
  }
}

/* ---- TÉMOIGNAGES (activer en M2+) ---- */
// Pour ajouter de vrais témoignages : décommenter ce bloc,
// remplir le tableau TEMOIGNAGES, et appeler renderTemoignages()
// depuis l'intérieur du bloc DOMContentLoaded ci-dessus.

/*
const TEMOIGNAGES = [
  {
    prenom:   "Amina",
    quartier: "Calavi Kpota",
    formule:  "AHI ÉQUILIBRÉ",
    note:     5,
    citation: "Ils m'ont livré à Kpota en moins de 24h. Tout était complet et bien emballé !",
    couleur:  "#1A5C38"
  },
  {
    prenom:   "Kofi",
    quartier: "Godomey",
    formule:  "AHI ESSENTIEL",
    note:     5,
    citation: "Enfin un service sérieux à Abomey-Calavi. Plus besoin de courir au marché.",
    couleur:  "#2E7D4F"
  }
];

function renderTemoignages(observer) {
  const grid = document.getElementById('temoignages-grid');
  if (!grid || !TEMOIGNAGES || TEMOIGNAGES.length === 0) return;

  grid.innerHTML = TEMOIGNAGES.map(t => `
    <div class="temoignage-card" data-reveal>
      <div class="temoignage-stars" aria-label="${t.note} étoiles sur 5">${'★'.repeat(t.note)}</div>
      <p class="temoignage-quote">« ${escapeHtml(t.citation)} »</p>
      <div class="temoignage-meta">
        <div class="temoignage-avatar" style="background:${t.couleur}" aria-hidden="true">${t.prenom[0]}</div>
        <div class="temoignage-info">
          <div class="name">${escapeHtml(t.prenom)}</div>
          <div class="detail">${escapeHtml(t.formule)} · ${escapeHtml(t.quartier)}</div>
        </div>
      </div>
    </div>
  `).join('');

  if (observer) {
    grid.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
  }
}
*/

/* ---- UTILITAIRES ---- */
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
