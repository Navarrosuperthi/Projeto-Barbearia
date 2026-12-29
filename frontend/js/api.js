// Única porta de comunicação com o backend (adiciona o token JWT automaticamente)
const USUARIOS_DEMO = {
  'cliente@teste.com': { id: 1, nome: 'Cliente Teste', perfil: 'cliente' },
  'barbeiro@teste.com': { id: 2, nome: 'Barbeiro Teste', perfil: 'barbeiro' },
  'admin@teste.com': { id: 3, nome: 'Admin Teste', perfil: 'admin' },
};

function demoAuth(caminho, corpo) {
  if (caminho === '/auth/login') {
    const u = USUARIOS_DEMO[corpo.email.toLowerCase()];
    if (!u || corpo.senha !== '123456') throw new Error('E-mail ou senha incorretos.');
    return { token: 'token-demo', usuario: u };
  }
  return { token: 'token-demo', usuario: { id: 99, nome: corpo.nome, perfil: 'cliente' } };
}

async function api(caminho, { metodo = 'GET', corpo } = {}) {
  if (CONFIG.MODO_DEMO && caminho.startsWith('/auth/')) return demoAuth(caminho, corpo);
  const token = localStorage.getItem('token');
  let resp;
  try {
    resp = await fetch(CONFIG.API_URL + caminho, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Tente novamente.');
  }
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    if (resp.status === 401 && token) sair(); // sessão expirada
    throw new Error(dados.mensagem || 'Não foi possível concluir a operação.');
  }
  return dados;
}