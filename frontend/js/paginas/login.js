const form = document.getElementById('formLogin');
const erro = document.getElementById('erro');
const botao = document.getElementById('entrar');

// Se já está logado, vai direto para a tela do seu perfil
const logado = usuarioLogado();
if (logado && localStorage.getItem('token')) irParaInicio(logado.perfil);

if (CONFIG.MODO_DEMO) document.getElementById('demo').hidden = false;

form.onsubmit = async (e) => {
  e.preventDefault();
  erro.textContent = '';
  botao.disabled = true;
  try {
    const dados = await api('/auth/login', {
      metodo: 'POST',
      corpo: { email: form.email.value.trim(), senha: form.senha.value },
    });
    salvarSessao(dados);
    irParaInicio(dados.usuario.perfil); // cliente, barbeiro ou admin
  } catch (err) {
    erro.textContent = err.message;
    botao.disabled = false;
  }
};