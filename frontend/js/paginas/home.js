// Dados de exemplo. Quando a API estiver pronta, troque por chamadas via api.js
// (GET /servicos, GET /barbeiros, GET /barbeiros/:id/horarios?data=...)
const servicos = [
  { id: 1, nome: 'Corte', preco: 45, min: 45, desc: 'Corte de precisão sob a preferência do cliente.' },
  { id: 2, nome: 'Barba e contorno', preco: 35, min: 30, desc: 'Aparo e óleo para uma barba bem desenhada.' },
  { id: 3, nome: 'Combo completo', preco: 65, min: 75, desc: 'Corte, barba, sombrancelha e bigode.' },
  { id: 4, nome: 'Luzes', preco: 80, min: 70, desc: 'Coloração com produtos, sendo possivel as luzes amarelas (ou brancas que demoram 70 min a mais).' },
  { id: 5, nome: 'Barba na navalha', preco: 30, min: 30, desc: 'Navalha tradicional e loção pós-barba.' },
  { id: 6, nome: 'Nevou', preco: 90, min: 80, desc: 'Coloração ao todo do cabelo, com a cor de preferência do cliente, seguida de hidratação.' },
];
const barbeiros = [
  { id: 1, nome: 'Thiago Oliveira Navarro', funcao: 'Barbeiro sênior, especialidade em luzes e platinados' },
  { id: 2, nome: 'Thiago Oliveira', funcao: 'Barbeiro experiente, especialidade em corte e degrade' },
  { id: 3, nome: 'Thiago', funcao: 'Barbeiro aprendiz, com especialidade em sombrancelha, barba e bigode' },
];
const depoimentos = [
  ['Rubens Peixoto', 'Melhor barbearia que já fui. O degradê ficou perfeito, devo agradecer especialmente aon trabalho do profissional Thiago Oliveira.'],
  ['Lidemir Alves', 'Venho há pouco menos de dois meses, mas já me sinto totalmente a vontade nesse ambiente. A atenção aos detalhes é incomparável, o serviço é excepcional.'],
  ['Alexandre Nunes', 'O combo completo vale cada centavo. Do corte à limpeza facial, tudo de primeira.'],
  ['Eric Gregorio', 'Ambiente limpo, sempre pontual e o agendamento online facilita muito minha rotina.'],
];

const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (id) => document.getElementById(id);
const estado = { servico: null, barbeiro: null, data: null, hora: null };
const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
let mesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

// Serviços (hero + cards + seletor)
$('heroPrecos').innerHTML = servicos.slice(0, 3).map(s => `<li><span>${s.nome}</span><span>${brl(s.preco)}</span></li>`).join('');
$('gradeServicos').innerHTML = servicos.map(s => `
  <article class="card-servico">
    <header><h3>${s.nome}</h3><span class="preco">${brl(s.preco)}</span></header>
    <p class="tempo">${s.min} min</p><p>${s.desc}</p>
    <button type="button" data-servico="${s.id}">Agendar →</button>
  </article>`).join('');
$('opServicos').innerHTML = servicos.map(s => `<button type="button" aria-pressed="false" data-id="${s.id}">${s.nome}<small>${brl(s.preco)} · ${s.min} min</small></button>`).join('');
$('opBarbeiros').innerHTML = barbeiros.map(b => `<button type="button" aria-pressed="false" data-id="${b.id}">${b.nome}<small>${b.funcao}</small></button>`).join('');

function selecionar(container, id, chave) {
  container.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === String(id))));
  estado[chave] = id; atualizarBotao();
}
$('opServicos').onclick = (e) => { const b = e.target.closest('button'); if (b) selecionar($('opServicos'), +b.dataset.id, 'servico'); };
$('opBarbeiros').onclick = (e) => { const b = e.target.closest('button'); if (b) selecionar($('opBarbeiros'), +b.dataset.id, 'barbeiro'); };
$('gradeServicos').onclick = (e) => {
  const b = e.target.closest('[data-servico]'); if (!b) return;
  selecionar($('opServicos'), +b.dataset.servico, 'servico');
  $('agendar').scrollIntoView();
};

// Calendário
function desenharCalendario() {
  const ano = mesAtual.getFullYear(), mes = mesAtual.getMonth();
  $('mesTitulo').textContent = mesAtual.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const vazios = new Date(ano, mes, 1).getDay();
  const dias = new Date(ano, mes + 1, 0).getDate();
  let html = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => `<span class="sem">${d}</span>`).join('') + '<span></span>'.repeat(vazios);
  for (let d = 1; d <= dias; d++) {
    const data = new Date(ano, mes, d);
    const indisponivel = data < hoje || data.getDay() === 0; // domingo fechado
    const marcado = estado.data && estado.data.getTime() === data.getTime();
    html += `<button type="button" data-dia="${d}" aria-pressed="${!!marcado}" ${indisponivel ? 'disabled' : ''}>${d}</button>`;
  }
  $('calendario').innerHTML = html;
}
$('mesAnt').onclick = () => { if (mesAtual > new Date(hoje.getFullYear(), hoje.getMonth(), 1)) { mesAtual.setMonth(mesAtual.getMonth() - 1); desenharCalendario(); } };
$('mesProx').onclick = () => { mesAtual.setMonth(mesAtual.getMonth() + 1); desenharCalendario(); };
$('calendario').onclick = (e) => {
  const b = e.target.closest('[data-dia]'); if (!b) return;
  estado.data = new Date(mesAtual.getFullYear(), mesAtual.getMonth(), +b.dataset.dia);
  estado.hora = null; desenharCalendario(); desenharHorarios(); atualizarBotao();
};

// Horários (simulados: alguns ocupados conforme o dia)
function desenharHorarios() {
  const sab = estado.data.getDay() === 6, fim = sab ? 17 : 19;
  let html = '';
  for (let h = 9; h < fim; h += 0.5) {
    const txt = `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
    const ocupado = (estado.data.getDate() + h * 2) % 5 === 0;
    html += `<button type="button" aria-pressed="false" data-hora="${txt}" ${ocupado ? 'disabled' : ''}>${txt}</button>`;
  }
  $('horarios').innerHTML = html;
}
$('horarios').onclick = (e) => {
  const b = e.target.closest('[data-hora]'); if (!b) return;
  $('horarios').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
  b.setAttribute('aria-pressed', 'true'); estado.hora = b.dataset.hora; atualizarBotao();
};

function atualizarBotao() { $('confirmar').disabled = !(estado.servico && estado.barbeiro && estado.data && estado.hora); }
$('confirmar').onclick = () => {
  const s = servicos.find(x => x.id === estado.servico), b = barbeiros.find(x => x.id === estado.barbeiro);
  const dataExtenso = estado.data.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  $('resultado').innerHTML = `
    <div class="ticket">
      <div class="ticket-topo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>AGENDAMENTO CONFIRMADO</div>
      <div class="ticket-corpo">
        <div><small>Serviço</small><strong>${s.nome}</strong></div>
        <div><small>Barbeiro</small><strong>${b.nome}</strong></div>
        <div><small>Data</small><strong class="cap">${dataExtenso}</strong></div>
        <div class="ticket-hora">${estado.hora}</div>
      </div>
      <div class="ticket-corte"></div>
      <div class="ticket-rodape"><span>TOTAL</span><span>${brl(s.preco)}</span></div>
    </div>`;
  $('resultado').scrollIntoView({ behavior: 'smooth', block: 'center' });
  // Próximo passo: enviar para POST /agendamentos via api.js
};

// Galeria e depoimentos
const fotos = ['corte1.jpg', 'corte2.jpg', 'corte3.jpg', 'corte4.jpg', 'corte5.jpg', 'corte6.jpg', 'corte7.jpg', 'corte8.jpg'];
$('galeriaGrade').innerHTML = fotos
  .map((arquivo, i) => `<img src="assets/imagens/${arquivo}" alt="Foto de corte ${i + 1}" loading="lazy">`)
  .join('');
const cards = depoimentos.map(([n, t]) => `<figure class="depoimento"><div class="estrelas" aria-label="5 estrelas">★★★★★</div><p>"${t}"</p><strong>${n.toUpperCase()}</strong></figure>`).join('');
$('depoimentosTrilho').innerHTML = cards + cards; // duplicado para o loop contínuo

desenharCalendario();