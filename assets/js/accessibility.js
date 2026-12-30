(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  const key = 'rw-accessibility-v1';
  const defaults = { contrast: false, size: 'normal', simple: false, motion: false };
  function readPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}') || {};
      const size = ['normal','medium','large'].includes(saved.size) ? saved.size : saved.largeText === true ? 'medium' : 'normal';
      return { contrast: saved.contrast === true, size, simple: saved.simple === true, motion: saved.motion === true };
    } catch (_) { return { ...defaults }; }
  }
  let prefs = readPrefs();
  function apply() {
    if (prefs.contrast) root.dataset.rwContrast = 'high'; else delete root.dataset.rwContrast;
    if (prefs.size !== 'normal') root.dataset.rwText = prefs.size; else delete root.dataset.rwText;
    if (prefs.simple) root.dataset.rwReading = 'simple'; else delete root.dataset.rwReading;
    if (prefs.motion) root.dataset.rwMotion = 'reduce'; else delete root.dataset.rwMotion;
    doc.dispatchEvent(new CustomEvent('rw:accessibilitychange'));
  }
  function save() {
    apply();
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (_) {}
  }
  apply();
  const dialog = doc.createElement('dialog');
  dialog.className = 'rw-access-dialog';
  dialog.id = 'rw-access-dialog';
  dialog.setAttribute('aria-labelledby', 'rw-access-title');
  dialog.innerHTML = '<div class="rw-access-head"><h2 id="rw-access-title">Accesibilidad</h2><button class="rw-access-close" type="button" aria-label="Cerrar preferencias de accesibilidad">×</button></div><p>Adapta la lectura a tus preferencias. Los ajustes se mantienen al navegar por el sitio.</p><label class="rw-access-option"><input type="checkbox" id="rw-access-contrast"><span><strong>Alto contraste</strong><small>Mayor contraste y enlaces subrayados.</small></span></label><fieldset class="rw-access-size"><legend>Tamaño del texto</legend><div class="rw-access-size-choices"><label><input type="radio" name="rw-access-size" value="normal">Normal</label><label><input type="radio" name="rw-access-size" value="medium">Mediano</label><label><input type="radio" name="rw-access-size" value="large">Grande</label></div></fieldset><label class="rw-access-option"><input type="checkbox" id="rw-access-simple"><span><strong>Lectura simplificada</strong><small>Menos fondos decorativos, más espacio entre textos y sin avance automático de imágenes.</small></span></label><label class="rw-access-option"><input type="checkbox" id="rw-access-motion"><span><strong>Reducir movimiento</strong><small>Desactiva animaciones y el avance automático de imágenes.</small></span></label><div class="rw-access-actions"><button type="button" class="rw-access-reset">Restablecer</button><button type="button" class="rw-access-done">Listo</button></div>';
  doc.body.append(dialog);
  const contrast = dialog.querySelector('#rw-access-contrast');
  const sizes = [...dialog.querySelectorAll('input[name="rw-access-size"]')];
  const simple = dialog.querySelector('#rw-access-simple');
  const motion = dialog.querySelector('#rw-access-motion');
  let opener = null;
  function sync() {
    contrast.checked = prefs.contrast;
    sizes.forEach(input => { input.checked = input.value === prefs.size; });
    simple.checked = prefs.simple;
    motion.checked = prefs.motion;
  }
  sync();
  function open(event) {
    opener = event.currentTarget;
    sync();
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else dialog.setAttribute('open','');
    contrast.focus();
  }
  function restoreFocus() {
    if (opener && opener.getClientRects().length) opener.focus();
    else (doc.querySelector('.menu-button,.menu-toggle,.rw-access-hero,.rw-access-inline') || doc.body).focus();
  }
  function close() {
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); restoreFocus(); }
  }
  dialog.addEventListener('close', restoreFocus);
  contrast.addEventListener('change', () => { prefs.contrast = contrast.checked; save(); });
  sizes.forEach(input => input.addEventListener('change', () => { if (input.checked) { prefs.size = input.value; save(); } }));
  simple.addEventListener('change', () => { prefs.simple = simple.checked; save(); });
  motion.addEventListener('change', () => { prefs.motion = motion.checked; save(); });
  dialog.querySelector('.rw-access-reset').addEventListener('click', () => { prefs = { ...defaults }; save(); sync(); });
  dialog.querySelector('.rw-access-done').addEventListener('click', close);
  dialog.querySelector('.rw-access-close').addEventListener('click', close);
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape' && typeof dialog.showModal !== 'function') close(); });
  const icon = '<svg class="rw-access-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3v18M12 5a7 7 0 0 1 0 14z" fill="currentColor" stroke="none"></path></svg>';
  function button(className) {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = className;
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-controls', dialog.id);
    b.innerHTML = icon + '<span>Accesibilidad</span>';
    b.addEventListener('click', open);
    return b;
  }
  const nav = doc.querySelector('header nav');
  if (nav) {
    const cta = nav.querySelector('.nav-action,.consult');
    const b = button('rw-access-nav');
    if (cta) nav.insertBefore(b, cta); else nav.append(b);
  } else {
    const main = doc.querySelector('main');
    if (main) main.prepend(button('rw-access-inline'));
    else doc.body.prepend(button('rw-access-inline'));
  }
  const home = doc.querySelector('#inicio .hero-main');
  if (home) home.prepend(button('rw-access-hero'));
  const footer = doc.querySelector('.privacy-footer') || doc.querySelector('footer .footer-inner') || doc.querySelector('footer');
  if (footer) footer.append(button('rw-access-footer'));
  const floating = button('rw-access-float');
  floating.setAttribute('aria-label', 'Accesibilidad: preferencias de lectura');
  floating.title = 'Accesibilidad';
  floating.innerHTML = '<svg class="rw-access-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="6.8" r="1.25" fill="currentColor" stroke="none"></circle><path d="M6.9 10.1 12 11.3l5.1-1.2M12 11.3v3.4m0 0-3 4.1m3-4.1 3 4.1"></path></svg>';
  const whatsapp = doc.querySelector('.floating-whatsapp');
  if (whatsapp) {
    floating.classList.add('rw-access-above-whatsapp');
    whatsapp.before(floating);
  } else {
    doc.body.append(floating);
  }
})();
