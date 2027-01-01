// Frise « parcours de la facture » (comment-ca-marche.html).
// Sans JS ou avec prefers-reduced-motion, la frise reste affichée terminée et immobile.
import { gsap } from 'gsap';

const frise = document.querySelector('.parcours');
const steps = [...document.querySelectorAll('.steps .step')];

if (frise && steps.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const q = gsap.utils.selector(frise);
  const last = steps.length - 1;
  const items = q('.parcours-item');

  // 1 seconde de timeline = 1 étape : tl.time(2) correspond à l'étape 3.
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.fromTo(q('.parcours-doc'), { x: 0, xPercent: 0 }, { x: 0, xPercent: 100, duration: last }, 0)
    .fromTo(q('.parcours-fait'), { scaleX: 0 }, { scaleX: 1, duration: last }, 0)
    .fromTo(q('.doc-lignes'), { opacity: 1 }, { opacity: 0, duration: 0.3 }, 1.6)
    .fromTo(q('.doc-barres'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.7)
    .fromTo(q('.doc-coche'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 2.7);

  // Position de lecture : où se trouve la ligne des 60 % de l'écran parmi les étapes.
  const position = () => {
    const ligne = window.innerHeight * 0.6;
    const tops = steps.map((s) => s.getBoundingClientRect().top);
    if (ligne <= tops[0]) return 0;
    for (let i = 0; i < last; i += 1) {
      if (ligne < tops[i + 1]) return i + (ligne - tops[i]) / (tops[i + 1] - tops[i]);
    }
    return last;
  };

  const marquer = () => {
    const t = tl.time() + 0.05;
    items.forEach((el, i) => el.classList.toggle('on', i <= t));
  };

  let attente = false;
  const suivre = () => {
    attente = false;
    gsap.to(tl, { time: position(), duration: 0.45, ease: 'power2.out', overwrite: true, onUpdate: marquer });
  };
  const demander = () => {
    if (!attente) { attente = true; requestAnimationFrame(suivre); }
  };

  frise.classList.add('is-live');
  tl.time(position());
  marquer();
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
}
