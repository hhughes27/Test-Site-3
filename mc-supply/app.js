const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(window.location.search);
document.body.classList.toggle('is-overlay', params.get('overlay') === '1');

document.querySelectorAll('[data-close-supply]').forEach((button) => {
  button.addEventListener('click', () => {
    if (window.parent !== window) {
      window.parent.postMessage('close-mc-supply', window.location.origin);
    } else {
      window.location.href = '../#contact';
    }
  });
});

const hero = document.querySelector('.supply-hero');
const object = document.querySelector('.hero-object');
if (hero && object && !reduceMotion) {
  const setTurn = (x = 0, y = 0) => {
    object.style.setProperty('--ry', `${x * 4.5}deg`);
    object.style.setProperty('--rx', `${y * -2.5}deg`);
  };
  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    setTurn(x, y);
  });
  hero.addEventListener('pointerleave', () => setTurn());
  window.addEventListener('scroll', () => {
    const rect = hero.getBoundingClientRect();
    const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(1, rect.height)));
    if (Math.abs(progress) > .02) setTurn(progress * .55, progress * .2);
  }, { passive: true });
}
