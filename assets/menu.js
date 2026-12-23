/* Phone menu: a button in the top bar opens a full-screen list built from the page's own nav links.
   It is a native <dialog>, so focus stays inside it and Esc closes it. Styles: assets/responsive.css */
(() => {
  const nav = document.querySelector('.nav'), links = nav && [...nav.querySelectorAll('.links a')];
  if (!links || !links.length || !window.HTMLDialogElement) return;

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menu-btn'; btn.innerHTML = '<i></i><i></i>';
  btn.setAttribute('aria-label', 'Open menu'); btn.setAttribute('aria-haspopup', 'dialog');
  nav.append(btn);

  const menu = document.createElement('dialog');
  menu.className = 'menu'; menu.setAttribute('aria-label', 'Menu');
  const logo = nav.querySelector('.logo');
  menu.innerHTML = `<div class="menu-in">
    <a class="menu-logo ui" style="position:absolute" href="${logo.getAttribute('href')}">${logo.textContent}</a>
    <button type="button" class="menu-x" aria-label="Close menu"><i></i><i></i></button>
    <nav class="menu-list" aria-label="Pages">${links.map((a, i) =>
      `<a href="${a.getAttribute('href')}" style="--i:${i}"${a.classList.contains('on') ? ' aria-current="page"' : ''}>${a.textContent}</a>`).join('')}</nav>
    <div class="menu-more"><a href="https://www.instagram.com/het.dhameliya/" target="_blank" rel="noopener">Instagram ↗</a><a href="mailto:hetdhameliyaa.n@gmail.com">Email ↗</a></div>
  </div>`;
  document.body.append(menu);

  const root = document.documentElement;
  btn.addEventListener('click', () => { menu.showModal(); root.style.overflow = 'hidden'; });
  menu.querySelector('.menu-x').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => { root.style.overflow = ''; });
  menu.querySelector('[aria-current]')?.addEventListener('click', (e) => { e.preventDefault(); menu.close(); scrollTo(0, 0); });
  matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches && menu.open) menu.close(); });
  addEventListener('pageshow', (e) => { if (e.persisted && menu.open) menu.close(); });   // back button: never return to an open menu
})();
