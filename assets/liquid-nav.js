/* Liquid-metal nav pill — plain-JS version of the React "LiquidMetalButton".
   One pill sits behind the current page's link, glides to the hovered link and back.
   Same shader and settings as the component (@paper-design/shaders, liquid metal):
   idle speed 0.6, hover 1, click burst 2.4 with a ripple. Desktop only (links are hidden on phones). */
import { ShaderMount, liquidMetalFragmentShader, emptyPixel } from 'https://cdn.jsdelivr.net/npm/@paper-design/shaders@0.0.82/+esm';

const links = document.querySelector('.links');
const PAD_X = 14, PAD_Y = 9;                // pill padding around the 11px label
const IDLE = 0.6, HOVER = 1, BURST = 2.4;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (links) {
  const css = document.createElement('style');
  css.textContent = `
    .links.lm-on{isolation:isolate;gap:30px}
    .links.lm-on a{position:relative;z-index:2;opacity:1 !important;text-decoration:none !important;transition:none !important}
    .links.lm-on a.lm-cur{color:var(--white,#FFEFB3)}
    .links.lm-on span{position:relative;z-index:2}
    .lm{position:absolute;left:0;top:0;z-index:1;border-radius:100px;pointer-events:none;visibility:hidden;
      transition:transform .55s cubic-bezier(.34,1.56,.64,1),width .45s cubic-bezier(.34,1.56,.64,1);
      background:linear-gradient(135deg,#fffbe6 0%,#9c8a45 28%,#fff6d4 46%,#5e5224 64%,#f4e7b6 82%,#b09d55 100%)}
    .lm.show{visibility:visible}
    .lm-metal{position:absolute;inset:0;border-radius:inherit;overflow:hidden}
    .lm-metal canvas{position:absolute !important;inset:0;width:100% !important;height:100% !important;display:block;border-radius:100px}
    .lm-core{position:absolute;inset:2px;border-radius:100px;background:linear-gradient(180deg,#03574D 0%,#012F2A 100%);overflow:hidden;transition:transform .15s ease}
    .lm.down .lm-core{transform:translateY(1px) scale(.98)}
    .lm-ripple{position:absolute;width:20px;height:20px;border-radius:50%;pointer-events:none;
      background:radial-gradient(circle,rgba(255,239,179,.35) 0%,rgba(255,239,179,0) 70%);animation:lm-ripple .6s ease-out forwards}
    @keyframes lm-ripple{0%{transform:translate(-50%,-50%) scale(0);opacity:.6}100%{transform:translate(-50%,-50%) scale(4);opacity:0}}
  `;
  document.head.append(css);

  const pill = document.createElement('div');
  pill.className = 'lm'; pill.setAttribute('aria-hidden', 'true');
  pill.innerHTML = '<div class="lm-metal"></div><div class="lm-core"></div>';
  links.prepend(pill);
  links.classList.add('lm-on');

  const anchors = [...links.querySelectorAll('a')];
  const active = links.querySelector('a.on') || null;
  let target = active, mount = null;

  const place = (a, instant) => {
    if (!a) { pill.classList.remove('show'); anchors.forEach((x) => x.classList.remove('lm-cur')); return; }
    if (instant) pill.style.transition = 'none';
    pill.style.width = a.offsetWidth + PAD_X * 2 + 'px';
    pill.style.height = a.offsetHeight + PAD_Y * 2 + 'px';
    pill.style.transform = `translate(${a.offsetLeft - PAD_X}px, ${a.offsetTop - PAD_Y}px)`;
    pill.classList.add('show');
    anchors.forEach((x) => x.classList.toggle('lm-cur', x === a));
    if (instant) { pill.offsetWidth; pill.style.transition = ''; }
  };
  // the shader only runs while the nav is on screen and the tab is visible (saves GPU/battery while scrolling)
  let want = IDLE, seen = true;
  const apply = () => mount?.setSpeed?.(still || !seen || document.hidden ? 0 : want);
  const speed = (s) => { want = s; apply(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; apply(); }).observe(links);
  document.addEventListener('visibilitychange', apply);

  anchors.forEach((a) => {
    a.addEventListener('mouseenter', () => { target = a; place(a); pill.classList.add('hot'); speed(HOVER); });
    a.addEventListener('focus', () => { target = a; place(a); });
    a.addEventListener('mousedown', () => pill.classList.add('down'));
    a.addEventListener('click', (e) => {
      speed(BURST); setTimeout(() => speed(pill.classList.contains('hot') ? HOVER : IDLE), 300);
      const r = pill.getBoundingClientRect(), dot = document.createElement('span');
      dot.className = 'lm-ripple'; dot.style.left = e.clientX - r.left + 'px'; dot.style.top = e.clientY - r.top + 'px';
      pill.querySelector('.lm-core').append(dot); setTimeout(() => dot.remove(), 600);
    });
  });
  addEventListener('mouseup', () => pill.classList.remove('down'));
  links.addEventListener('mouseleave', () => { target = active; place(active); pill.classList.remove('hot', 'down'); speed(IDLE); });
  links.addEventListener('focusout', (e) => { if (!links.contains(e.relatedTarget)) { target = active; place(active); } });

  const start = () => {
    place(target, true);
    if (mount) return;
    const img = new Image(); img.src = emptyPixel;
    img.decode().catch(() => {}).then(() => {
      try {
        mount = new ShaderMount(pill.querySelector('.lm-metal'), liquidMetalFragmentShader, {
          u_image: img, u_isImage: false,
          u_colorBack: [0, 0, 0, 0], u_colorTint: [1.0, 0.94, 0.70, 0.75],
          u_repetition: 4, u_softness: 0.5, u_shiftRed: 0.3, u_shiftBlue: 0.3,
          u_distortion: 0, u_contour: 0, u_angle: 45, u_shape: 1,
          u_fit: 1, u_scale: 8, u_rotation: 0, u_offsetX: 0.1, u_offsetY: -0.1,
          u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0,
        }, undefined, still ? 0 : IDLE);
        apply();
      } catch (err) { /* no WebGL: the CSS chrome gradient stays as the ring */ }
    });
  };

  // only on screens where the links are visible; re-measure once fonts load and on resize
  const wide = matchMedia('(min-width: 768px)');
  const check = () => { if (wide.matches) start(); };
  document.fonts.ready.then(check);
  wide.addEventListener('change', check);
  addEventListener('resize', () => place(target, true));
  check();
}
