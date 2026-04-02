/* ---------------------------------------------------------------
   NAMESPACE GLOBAL PMRV - CORE ENGINE
--------------------------------------------------------------- */
window.PMRV = window.PMRV || {};

PMRV.core = (function() {
  const SCREENS = [
    'home','assumir','patrulhamento','infracoes','envolvidos','pmrv','danos',
    'relatorio','pesos','tacografo','croqui','rodovias-ref','docs',
    'guia-ciclomotores','guia-estrangeiros','prazos-transito','prazos-gerais',
    'guia-aet','guia-sinistros','help','ended'
  ];

  function go(name) {
    SCREENS.forEach(id => {
      const el = document.getElementById('screen-' + id);
      if (el) el.classList.toggle('active', id === name);
    });

    const app = document.querySelector('.app');
    if (app) app.classList.toggle('app-wide', name === 'infracoes' || name === 'croqui');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name === 'pesos' && typeof window.pes_init === 'function') window.pes_init();
    if (name === 'tacografo' && typeof window.tac_init === 'function') window.tac_init();
    if (name === 'prazos-transito' && typeof window.prazos_init === 'function') window.prazos_init();
    if (name === 'patrulhamento' && typeof window.pat_init === 'function') window.pat_init();
  }

  function cic_switchTab(tab) {
    const contentRegras = document.getElementById('cic-content-regras');
    const contentDecisao = document.getElementById('cic-content-decisao');
    const tabRegras = document.getElementById('tab-cic-regras');
    const tabDecisao = document.getElementById('tab-cic-decisao');
    if (contentRegras && contentDecisao) {
      contentRegras.classList.toggle('hidden', tab !== 'regras');
      contentDecisao.classList.toggle('hidden', tab !== 'decisao');
      tabRegras.classList.toggle('btn-primary', tab === 'regras');
      tabDecisao.classList.toggle('btn-primary', tab === 'decisao');
    }
  }

  function sin_zoom(code, title, desc, img) {
    const modal = document.getElementById('sin-zoom-modal');
    if (!modal) return;
    document.getElementById('sin-zoom-code').innerText = code;
    document.getElementById('sin-zoom-title').innerText = title;
    document.getElementById('sin-zoom-desc').innerText = desc;
    document.getElementById('sin-zoom-img').src = 'img/sinistros/' + img;
    modal.classList.add('show');
  }

  function sin_closeZoom() {
    const modal = document.getElementById('sin-zoom-modal');
    if (modal) modal.classList.remove('show');
  }

  function sin_closeZoomOnBackdrop(e) {
    if (e.target.id === 'sin-zoom-modal') sin_closeZoom();
  }

  function bindDeclarativeHandlers() {
    document.addEventListener('click', e => {
      const target = e.target.closest('[data-click]');
      if (target) {
        const code = target.getAttribute('data-click');
        try { new Function(code).call(target); } catch(err) { console.error(err); }
      }
    });
    document.addEventListener('input', e => {
      const target = e.target.closest('[data-input]');
      if (target) {
        const code = target.getAttribute('data-input');
        try { new Function(code).call(target); } catch(err) { console.error(err); }
      }
    });
  }

  return { go, cic_switchTab, sin_zoom, sin_closeZoom, sin_closeZoomOnBackdrop, bindDeclarativeHandlers };
})();

window.go = PMRV.core.go;
window.cic_switchTab = PMRV.core.cic_switchTab;
window.sin_zoom = PMRV.core.sin_zoom;
window.sin_closeZoom = PMRV.core.sin_closeZoom;
window.sin_closeZoomOnBackdrop = PMRV.core.sin_closeZoomOnBackdrop;

document.addEventListener('DOMContentLoaded', PMRV.core.bindDeclarativeHandlers);
