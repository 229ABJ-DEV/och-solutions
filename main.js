// OCH Solutions — interactions partagées
document.addEventListener('DOMContentLoaded', () => {

  // En-tête : état au scroll
  const entete = document.querySelector('.entete');
  const onScroll = () => {
    if (!entete) return;
    entete.classList.toggle('scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('.menu-mobile');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('ouvert');
      menu.classList.toggle('ouvert');
      document.body.style.overflow = menu.classList.contains('ouvert') ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('ouvert');
      menu.classList.remove('ouvert');
      document.body.style.overflow = '';
    }));
  }

  // Reveal au scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  // FAQ accordéon
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const dejaOuvert = item.classList.contains('ouvert');
      item.parentElement.querySelectorAll('.faq-item').forEach(i => i.classList.remove('ouvert'));
      if (!dejaOuvert) item.classList.add('ouvert');
    });
  });

  // Chiffres : compteur animé
  document.querySelectorAll('[data-compte]').forEach(el => {
    const cible = parseFloat(el.dataset.compte);
    const suffixe = el.dataset.suffixe || '';
    const decimales = el.dataset.compte.includes('.') ? 1 : 0;
    let joue = false;
    const jouer = () => {
      if (joue) return;
      joue = true;
      const duree = 1400;
      const depart = performance.now();
      const anime = (t) => {
        const p = Math.min((t - depart) / duree, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = (cible * ease).toFixed(decimales) + suffixe;
        if (p < 1) requestAnimationFrame(anime);
      };
      requestAnimationFrame(anime);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries, obs) => {
        entries.forEach(e => { if (e.isIntersecting) { jouer(); obs.disconnect(); } });
      }, { threshold: 0.5 }).observe(el);
    } else { jouer(); }
  });
});
