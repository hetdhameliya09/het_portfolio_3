/* Neon "Dhameliya" in the footer: stays switched off until the sign scrolls into view,
   then flickers on once (CSS keyframes in footer.css) and keeps a gentle hum.
   Without this script, or with reduced motion, the sign is simply lit. */
(() => {
  const sign = document.querySelector('.wf-neon');
  if (!sign || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  sign.classList.add('wf-wait');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    sign.classList.remove('wf-wait'); sign.classList.add('wf-lit');
  }, { threshold: 0.2 });
  io.observe(sign);
})();
