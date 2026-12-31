/* Analítica optativa. Sin etiqueta de Google antes de una decisión afirmativa. */
(() => {
  'use strict';
  const id = 'G-ZHBWGTCJCZ';
  const key = 'rw.analytics.preference.v1';
  const storageDays = 180;
  const disabledPage = document.documentElement.hasAttribute('data-no-analytics');
  const days = storageDays * 86400000;
  let choice = null;
  let activated = false;
  let panel;
  let opener;
  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && ['accept','reject'].includes(saved.choice) && saved.expires > Date.now()) return saved.choice;
    } catch (_) {}
    return null;
  };
  const store = value => {
    try { localStorage.setItem(key, JSON.stringify({choice:value,expires:Date.now()+days})); } catch (_) {}
  };
  const removeAnalyticsCookies = () => {
    // Solo cookies propias de Google Analytics, no preferencias o datos de formularios.
    document.cookie.split(';').map(x=>x.split('=')[0].trim()).filter(x=>/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(x)).forEach(name=>{
      const deletion=name+'=; Max-Age=0; Path=/; SameSite=Lax';
      document.cookie=deletion;
      if (/(^|\.)rolfwinser\.cl$/.test(location.hostname)) document.cookie=deletion+'; Domain=rolfwinser.cl';
    });
  };
  const activate = () => {
    if (disabledPage || choice !== 'accept' || activated) return;
    activated = true;
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){if (choice==='accept') window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{
      allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname,
      page_referrer:''
    });
    const tag=document.createElement('script');
    tag.async=true;
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(tag);
  };
  const updateStatus = () => {
    document.querySelectorAll('[data-analytics-status]').forEach(el=>{
      el.textContent=choice==='accept'?'Preferencia actual: estadísticas aceptadas.':choice==='reject'?'Preferencia actual: estadísticas rechazadas.':'Aún no has seleccionado una preferencia. Las estadísticas están desactivadas.';
    });
  };
  const decide = value => {
    choice=value;
    store(value);
    if (value==='accept') activate();
    else {
      window['ga-disable-'+id]=true;
      if (activated && window.dataLayer) {
        // Evitar nuevos eventos y retirar consentimiento estando la etiqueta ya cargada.
        (function(){window.dataLayer.push(arguments);})('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      }
      removeAnalyticsCookies();
      if (activated) { window.location.reload(); return; }
    }
    updateStatus();
    if (panel) panel.hidden=true;
    if (opener) opener.focus();
  };
  const open = (trigger) => {
    if (!panel) {
      panel=document.createElement('section');
      panel.className='rw-analytics-panel';
      panel.setAttribute('aria-label','Preferencias de estadísticas');
      panel.innerHTML='<h2 tabindex="-1">Estadísticas opcionales</h2><p>Para mejorar esta web, podemos medir visitas y descargas con Google Analytics. Puedes continuar y descargar todos los recursos sin aceptar.</p><a href="/privacidad.html">Más información sobre privacidad</a><div class="rw-analytics-actions"><button type="button" data-rw-choice="reject">Rechazar</button><button type="button" data-rw-choice="accept">Aceptar estadísticas</button></div>';
      const footer = document.querySelector('footer');
      if (footer) footer.before(panel); else document.body.append(panel);
      panel.querySelectorAll('[data-rw-choice]').forEach(el=>el.addEventListener('click',()=>decide(el.dataset.rwChoice)));
    }
    opener=trigger||null;
    panel.hidden=false;
    if (trigger) panel.querySelector('h2').focus();
  };
  choice=read();
  if (choice==='accept') activate();
  else {window['ga-disable-'+id]=true; removeAnalyticsCookies();}
  updateStatus();
  document.querySelectorAll('[data-privacy-settings]').forEach(el=>{
    el.hidden=false;
    el.addEventListener('click',()=>open(el));
  });
  if (!disabledPage && !choice) open(null);
  // Evento propio y estable, separado de file_download automático de GA4.
  // Nunca enviamos correos, texto de mensajes, diagnósticos ni parámetros de URL.
  if (!disabledPage) document.addEventListener('click',event=>{
    if (choice!=='accept'||typeof window.gtag!=='function') return;
    const link=event.target.closest('a[href]');
    if (!link) return;
    let url;
    try {url=new URL(link.href,location.origin);} catch (_) {return;}
    if (url.origin!==location.origin) return;
    const path=url.pathname;
    const planner=path.match(/^\/assets\/resources\/planificadores-2027\/(\d{2})-[a-z]+-2027\.pdf$/);
    const annual=path==='/assets/resources/planificadores-2027/mes-a-mes-2027.pdf';
    const guide=path.match(/^\/assets\/resources\/(cuando-puede-ayudar-terapia-ocupacional|cuando-lo-cotidiano-empieza-a-costar|volver-a-empezar-con-un-paso-posible)\.pdf$/);
    if (!planner&&!annual&&!guide) return;
    const name=path.slice(path.lastIndexOf('/')+1,-4);
    window.gtag('event','resource_download',{resource_type:guide?'guide':annual?'planner_annual':'planner_month',resource_name:name,resource_month:planner?planner[1]:annual?'all':'not_applicable'});
  });
})();
