// Sessão, redirecionamento por perfil e menu
const DESTINOS = {
  cliente: 'index.html',
  barbeiro: 'barbeiro/agenda.html',
  admin: 'admin/servicos.html',
};

const MENUS = {
  cliente: [
    ['Serviços', 'index.html#servicos'], ['Galeria', 'index.html#galeria'],
    ['Depoimentos', 'index.html#depoimentos'], ['Contato', 'index.html#contato'],
    ['Meus agendamentos', 'cliente/meus-agendamentos.html'],
    ['Agendar horário', 'index.html#agendar', 'botao'],
  ],
  barbeiro: [['Minha agenda', 'barbeiro/agenda.html']],
  admin: [['Serviços', 'admin/servicos.html'], ['Barbeiros', 'admin/barbeiros.html']],
};

function usuarioLogado() {
  try { return JSON.parse(localStorage.getItem('usuario')); } catch { return null; }
}
function salvarSessao({ token, usuario }) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}
function sair() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  location.replace(RAIZ + 'login.html');
}
function irParaInicio(perfil) { location.replace(RAIZ + DESTINOS[perfil]); }

// Protege a página: sem login volta ao login; perfil errado vai para o início do seu perfil
function exigirPerfil(perfis) {
  const u = usuarioLogado();
  if (!u || !localStorage.getItem('token')) { location.replace(RAIZ + 'login.html'); return null; }
  if (!perfis.includes(u.perfil)) { irParaInicio(u.perfil); return null; }
  return u;
}

function montarMenu() {
  const nav = document.getElementById('menu');
  const u = usuarioLogado();
  if (!nav || !u) return;
  nav.innerHTML = MENUS[u.perfil]
    .map(([texto, href, classe]) => `<a href="${RAIZ + href}" ${classe ? `class="${classe}"` : ''}>${texto}</a>`)
    .join('') + `<button type="button" class="sair" id="btnSair">Sair</button>`;
  document.getElementById('btnSair').onclick = sair;
}
document.addEventListener('DOMContentLoaded', montarMenu);

// Voltar no navegador após sair não pode mostrar uma página protegida guardada em cache
window.addEventListener('pageshow', (e) => {
  if (e.persisted && document.getElementById('menu') && !usuarioLogado()) location.replace(RAIZ + 'login.html');
});