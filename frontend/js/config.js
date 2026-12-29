// Configuração geral do frontend
const CONFIG = {
  API_URL: 'http://localhost:3000',
  // MODO_DEMO: simula o login sem backend para testar as telas.
  // Coloque false quando as rotas /auth/login e /auth/cadastro existirem.
  MODO_DEMO: true,
};
// Endereço da pasta frontend/, usado para montar links em qualquer subpasta
const RAIZ = document.currentScript.src.replace(/js\/config\.js.*$/, '');