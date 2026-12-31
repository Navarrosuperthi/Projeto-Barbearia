// Efeitos visuais: menu mobile, entrada suave, seção ativa e galeria ampliada
(() => {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pronto = (fn) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();

  // Menu hambúrguer (celular)
  const topo = document.querySelector('.topo');
  const menu = document.getElementById('menu');
  if (topo && menu) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hamburguer';
    btn.setAttribute('aria-label', 'Abrir menu');
    btn.setAttribute('aria-controls', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><span></span><span></span>';
    topo.appendChild(btn);
    const alternar = (abrir) => { topo.classList.toggle('menu-aberto', abrir); btn.setAttribute('aria-expanded', String(abrir)); };
    btn.onclick = () => alternar(!topo.classList.contains('menu-aberto'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a, button')) alternar(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') alternar(false); });
    matchMedia('(min-width: 761px)').addEventListener('change', () => alternar(false));
  }

  pronto(() => {
    // Entrada suave ao rolar
    if (!reduzir && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entradas) => entradas.forEach((e) => {
        if (!e.isIntersecting && e.boundingClientRect.top >= 0) return; // ainda abaixo da tela
        e.target.classList.add('visivel');
        io.unobserve(e.target);
        setTimeout(() => e.target.classList.remove('reveal', 'visivel'), 1200);
      }), { threshold: 0.1 });
      document.querySelectorAll('section h2, .sub, .card-servico, .galeria img, .contato li, .mapa').forEach((el) => {
        el.style.setProperty('--i', Math.min([...el.parentElement.children].indexOf(el), 8));
        el.classList.add('reveal');
        io.observe(el);
      });
    }

    // Link do menu da seção que está na tela
    const links = menu ? [...menu.querySelectorAll('a')] : [];
    const ids = ['servicos', 'agendar', 'galeria', 'depoimentos', 'contato'];
    const secoes = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (links.length && secoes.length) {
      const opcoes = { rootMargin: '-45% 0px -50% 0px' };
      const spy = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) links.forEach((a) => a.classList.toggle('ativo', !a.classList.contains('botao') && a.hash === '#' + e.target.id));
      }), opcoes);
      secoes.forEach((s) => spy.observe(s));
      const hero = document.getElementById('inicio');
      if (hero) new IntersectionObserver((es) => { if (es[0].isIntersecting) links.forEach((a) => a.classList.remove('ativo')); }, opcoes).observe(hero);
    }

    // Galeria ampliada
    const grade = document.getElementById('galeriaGrade');
    if (grade) {
      const lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Foto ampliada');
      lb.innerHTML = '<button type="button" class="lb-btn lb-fechar" aria-label="Fechar">×</button>' +
        '<button type="button" class="lb-btn lb-ant" aria-label="Foto anterior">‹</button><img alt="">' +
        '<button type="button" class="lb-btn lb-prox" aria-label="Próxima foto">›</button>';
      document.body.appendChild(lb);
      const img = lb.querySelector('img');
      const fotos = () => [...grade.querySelectorAll('img')];
      let atual = 0, origem = null;
      fotos().forEach((f) => { f.tabIndex = 0; });
      const mostrar = (n) => { const f = fotos(); atual = (n + f.length) % f.length; img.src = f[atual].src; img.alt = f[atual].alt; };
      const abrir = (n) => { origem = document.activeElement; mostrar(n); lb.classList.add('aberto'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-fechar').focus(); };
      const fechar = () => { lb.classList.remove('aberto'); document.body.style.overflow = ''; if (origem && origem.focus) origem.focus(); };
      grade.addEventListener('click', (e) => { const f = e.target.closest('img'); if (f) abrir(fotos().indexOf(f)); });
      grade.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'IMG') e.target.click(); });
      lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target.closest('.lb-fechar')) fechar();
        else if (e.target.closest('.lb-ant')) mostrar(atual - 1);
        else if (e.target.closest('.lb-prox')) mostrar(atual + 1);
      });
      document.addEventListener('keydown', (e) => {
        if (!lb.classList.contains('aberto')) return;
        if (e.key === 'Escape') fechar();
        if (e.key === 'ArrowLeft') mostrar(atual - 1);
        if (e.key === 'ArrowRight') mostrar(atual + 1);
      });
    }
  });
})();