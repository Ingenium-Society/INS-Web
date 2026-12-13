// React Bits Fade Content's Mist preset, adapted to native animations.
// Each soft patch expands around its own anchor as the content sharpens.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const playing = new Map<Element, Animation>();
const targets = document.querySelectorAll([
  '#about .container > *', '#explorer > *', '#projects .container > *',
  '#gallery > *', '.division .builds > *', '.division .projects > *',
  'main .story > *', 'main .cover', 'main .container > article', 'main article > nav',
].join(', '));

const patches = ['18% 32%', '42% 74%', '68% 21%', '86% 62%'];
const mist = {
  maskImage: patches.map(at => `radial-gradient(ellipse 50% 50% at ${at}, black 30%, transparent 100%)`).join(','),
  maskPosition: patches.join(','),
  maskRepeat: 'no-repeat',
};

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting, boundingClientRect } of entries) {
    if (!isIntersecting) {
      // Only arm content below the fold. Leave deep links and restored views clear.
      // The observer fires after paint. Conceal the target while it's still
      // offscreen so a fast scroll never paints the clear content first.
      if (boundingClientRect.top >= innerHeight) target.setAttribute('data-mist-pending', '');
      continue;
    }
    if (!target.hasAttribute('data-mist-pending')) continue;
    target.removeAttribute('data-mist-pending');
    observer.unobserve(target);
    if (target.matches(':focus-within')) continue;
    const animation = target.animate([
      { ...mist, maskSize: '12% 16%', opacity: 0, filter: 'blur(10px)' },
      { ...mist, maskSize: '260% 300%', opacity: 1, filter: 'blur(0px)' },
    ], {
      id: 'scroll-reveal', fill: 'backwards', duration: 1800, easing: 'cubic-bezier(.3333,1,.6667,1)',
    });
    playing.set(target, animation);
    animation.onfinish = () => playing.delete(target);
  }
});

function clearReveals() {
  observer.disconnect();
  targets.forEach(target => target.removeAttribute('data-mist-pending'));
  playing.forEach(animation => animation.cancel());
  playing.clear();
}
function syncReveals() {
  clearReveals();
  if (document.documentElement.dataset.fx === 'on' && !reducedMotion.matches) {
    targets.forEach(target => observer.observe(target));
  }
}
document.addEventListener('focusin', event => {
  for (const [target, animation] of playing) {
    if (target.contains(event.target as Node)) animation.finish();
  }
});
document.addEventListener('fxchange', syncReveals);
reducedMotion.addEventListener('change', syncReveals);
window.addEventListener('pagehide', clearReveals);
window.addEventListener('pageshow', syncReveals);
if (document.readyState === 'complete') syncReveals();
