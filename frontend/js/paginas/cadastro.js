const form = document.getElementById('formCadastro');
const erro = document.getElementById('erro');
const botao = document.getElementById('criar');

// Máscara simples de telefone: (11) 99999-0000
form.telefone.oninput = () => {
  const n = form.telefone.value.replace(/\D/g, '').slice(0, 11);
  form.telefone.value = n.length > 6 ? `(${n.slice(0, 2)}) ${n.slice(2, n.length - 4)}-${n.slice(-4)}`
    : n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2)}` : n;
};

form.onsubmit = async (e) => {
  e.preventDefault();
  erro.textContent = '';
  const telefone = form.telefone.value.replace(/\D/g, '');
  if (telefone.length < 10) return (erro.textContent = 'Informe um telefone válido com DDD.');
  if (form.senha.value.length < 6) return (erro.textContent = 'A senha deve ter pelo menos 6 caracteres.');
  if (form.senha.value !== form.confirmar.value) return (erro.textContent = 'As senhas não conferem.');

  botao.disabled = true;
  try {
    const dados = await api('/auth/cadastro', {
      metodo: 'POST',
      corpo: { nome: form.nome.value.trim(), email: form.email.value.trim(), telefone, senha: form.senha.value },
    });
    salvarSessao(dados);
    irParaInicio('cliente'); // cadastro público é sempre de cliente
  } catch (err) {
    erro.textContent = err.message;
    botao.disabled = false;
  }
};

// Ao voltar pelo botão do navegador, o botão não pode ficar travado
window.addEventListener('pageshow', () => { botao.disabled = false; });