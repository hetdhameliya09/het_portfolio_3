/* 3D chrome logo in the footer. The model was rendered from 25 angles (assets/sign3d); this script shows the angle
   that follows the mouse, or sways slowly on its own on touch screens. It only loads and runs near the footer.
   Without it, or with reduced motion, the front view stays as a normal picture. */
(() => {
  const sign = document.querySelector('.wf-sign'), poster = sign && sign.querySelector('img');
  if (!sign || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const N = 25, frames = [], canvas = document.createElement('canvas'), x = canvas.getContext('2d');
  let pos = (N - 1) / 2, target = null, movedAt = 0, visible = false, raf = 0;

  const load = () => {
    const w = sign.clientWidth * Math.min(devicePixelRatio, 2) > 900 ? 1600 : 800;
    canvas.width = w; canvas.height = w * 584 / 1600;
    return Promise.all(Array.from({ length: N }, (_, i) => { const im = new Image(); im.src = `assets/sign3d/${w}-${String(i).padStart(2, '0')}.webp`; frames[i] = im; return im.decode(); }));
  };
  // where the two sparkle points (top left of the D, top right of the A) are in each angle: x, y, x, y as parts of the picture
  const PTS = [[.1799,.4176,.8789,.3996],[.1737,.4169,.8825,.4005],[.1678,.4162,.8854,.4015],[.1622,.4155,.8878,.4024],[.1569,.4148,.8895,.4034],[.1518,.4140,.8908,.4043],[.1472,.4133,.8915,.4053],[.1428,.4125,.8916,.4062],[.1388,.4117,.8913,.4071],[.1352,.4109,.8904,.4080],[.1319,.4101,.8891,.4089],[.1291,.4092,.8873,.4098],[.1266,.4084,.8851,.4107],[.1246,.4075,.8824,.4115],[.1230,.4066,.8793,.4124],[.1219,.4057,.8758,.4132],[.1212,.4048,.8719,.4140],[.1210,.4039,.8676,.4148],[.1214,.4030,.8630,.4156],[.1222,.4021,.8581,.4163],[.1236,.4012,.8528,.4171],[.1255,.4002,.8472,.4178],[.1279,.3993,.8413,.4185],[.1309,.3983,.8351,.4192],[.1345,.3974,.8287,.4199]];
  const star = new Image(); star.src = 'assets/sign3d/star.webp';
  const draw = (t) => {
    const W = canvas.width, H = canvas.height, a = Math.min(Math.floor(pos), N - 2), f = pos - a;
    const p = PTS[a].map((v, i) => v + (PTS[a + 1][i] - v) * f);
    x.globalAlpha = 1; x.clearRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';             // mix the two nearest angles, each stretched to line up with the other
    [[a, 1 - f], [a + 1, f]].forEach(([k, mix]) => {
      if (mix < 0.004) return;
      const q = PTS[k], sx = (p[2] - p[0]) / (q[2] - q[0]), dy = (p[1] + p[3] - q[1] - q[3]) / 2;
      x.globalAlpha = mix; x.drawImage(frames[k], (p[0] - q[0] * sx) * W, dy * H, W * sx, H);
    });
    x.globalCompositeOperation = 'source-over';
    if (star.complete && star.naturalWidth) [[p[0], p[1], .36, 0], [p[2], p[3], .30, 2]].forEach(([u, v, size, ph]) => {
      const s = size * W * (1 + 0.1 * Math.sin(t / 700 + ph)); x.globalAlpha = 0.92 + 0.08 * Math.sin(t / 700 + ph);
      x.drawImage(star, u * W - s / 2, v * H - s / 2, s, s);
    });
  };
  const tick = (t) => {
    if (!visible) { raf = 0; return; }
    const sway = (N - 1) / 2 * (1 + 0.82 * Math.sin(t / 1900));
    const goal = target !== null && t - movedAt < 2500 ? target : sway;
    pos = Math.min(N - 1, Math.max(0, pos + (goal - pos) * 0.07));
    draw(t); raf = requestAnimationFrame(tick);
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    target = (e.clientX / innerWidth) * (N - 1); movedAt = performance.now();
  }, { passive: true });

  new IntersectionObserver(([e], io) => {               // start loading a screen before it is needed
    if (!e.isIntersecting) return;
    io.disconnect();
    load().then(() => {
      draw(0); sign.append(canvas); poster.style.visibility = 'hidden';
      new IntersectionObserver(([v]) => { visible = v.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(sign);
    }).catch(() => {});                                 // a frame failed: keep the still picture
  }, { rootMargin: '100% 0px' }).observe(sign);
})();
