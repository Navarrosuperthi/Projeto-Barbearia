const form = document.getElementById('formLogin');
const erro = document.getElementById('erro');
const botao = document.getElementById('entrar');

if (CONFIG.MODO_DEMO) document.getElementById('demo').hidden = false;

// Ao voltar para esta tela pelo botão do navegador, o formulário volta limpo e o botão ativo
window.addEventListener('pageshow', () => {
  botao.disabled = false;
  erro.textContent = '';
  form.senha.value = '';
});

form.onsubmit = async (e) => {
  e.preventDefault();
  erro.textContent = '';
  botao.disabled = true;
  try {
    const dados = await api('/auth/login', {
      metodo: 'POST',
      corpo: { email: form.email.value.trim(), senha: form.senha.value },
    });
    salvarSessao(dados); // entrar de novo com outra conta substitui a sessão anterior
    irParaInicio(dados.usuario.perfil); // cliente, barbeiro ou admin
  } catch (err) {
    erro.textContent = err.message;
    botao.disabled = false;
  }
};