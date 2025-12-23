
function fmt(n){return n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function parseNum(id){const v=parseFloat(document.getElementById(id).value.replace(',','.'));return isNaN(v)?0:v}
function calcular(){
  const regime = document.getElementById('regime').value;
  const salario = parseNum('salario');
  const horas = parseNum('horas');
  const adicionais = parseNum('adicionais');
  const vr = parseNum('vr');
  const vt = parseNum('vt');
  const plano = parseNum('plano');
  const outros = parseNum('outros');

  // Alíquotas editáveis
  const ali_fgts = parseNum('ali_fgts');
  const ali_multa = parseNum('ali_multa');
  const ali_inss = parseNum('ali_inss');

  const remuneracao = salario + horas + adicionais;

  // Provisões (1/12 avos)
  const ferias = salario/12;
  const umTerco = ferias/3;
  const decimo = salario/12;
  const aviso = salario/12;
  const provisoes = ferias + umTerco + decimo + aviso;

  const beneficios = vr + vt + plano + outros;

  // Base FGTS: salário + provisões elegíveis
  const baseFGTS = remuneracao + provisoes;
  const fgts = baseFGTS * ali_fgts/100;
  // Multa FGTS aplica direto sobre base de provisões 1/12: usar % inteiro (ex 40%)
  const multa = baseFGTS * ali_multa/100;

  const inss = remuneracao * ali_inss/100; // em branco por padrão

  const fluxo = remuneracao + beneficios + fgts + inss;
  const provMensal = provisoes + multa;
  const total = fluxo + provMensal;

  document.getElementById('fluxo').innerHTML = 'Fluxo de Caixa:<br><strong>R$ '+fmt(fluxo)+'</strong>';
  document.getElementById('provisoes').innerHTML = 'Provisões:<br><strong>R$ '+fmt(provMensal)+'</strong>';
  document.getElementById('total').innerHTML = 'Custo Total:<br><strong>R$ '+fmt(total)+'</strong>';

  // Tabela de breakdown
  const tb = document.getElementById('tabela');
  tb.innerHTML = `
    <tr><th>Componente</th><th>Valor (R$)</th></tr>
    <tr><td>Remuneração (salário+extras+adicionais)</td><td>${fmt(remuneracao)}</td></tr>
    <tr><td>Benefícios (VA/VR + VT + Plano + Outros)</td><td>${fmt(beneficios)}</td></tr>
    <tr><td>FGTS (${fmt(ali_fgts)}%)</td><td>${fmt(fgts)}</td></tr>
    <tr><td>Multa FGTS (${fmt(ali_multa)}%)</td><td>${fmt(multa)}</td></tr>
    <tr><td>INSS+RAT+Terceiros (${fmt(ali_inss)}%)</td><td>${fmt(inss)}</td></tr>
    <tr><td><strong>Impacto no Fluxo de Caixa</strong></td><td><strong>${fmt(fluxo)}</strong></td></tr>
    <tr><td>Provisões (férias 1/12, 1/3, 13º 1/12, aviso 1/12)</td><td>${fmt(provisoes)}</td></tr>
    <tr><td>Multa FGTS (sobre base FGTS)</td><td>${fmt(multa)}</td></tr>
    <tr><td><strong>Provisões Mensalizadas</strong></td><td><strong>${fmt(provMensal)}</strong></td></tr>
    <tr><td><strong>Custo Efetivo Total</strong></td><td><strong>${fmt(total)}</strong></td></tr>
  `;

}

function exportarPDF(){
  const { jsPDF } = window.jspdf;
  if(!jsPDF){ alert('Biblioteca jsPDF não carregada. Verifique a conexão.'); return; }
  const doc = new jsPDF({unit:'pt',format:'a4'});
  const titulo = 'Simulador de Custo Efetivo';
  doc.setFontSize(16); doc.text(titulo, 40, 40);
  const empresa = document.getElementById('empresa').value || '';
  const regime = document.getElementById('regime').value || '';
  doc.setFontSize(12);
  doc.text('Empresa: '+empresa, 40, 70);
  doc.text('Regime: '+regime, 40, 90);

  // Coletar cards
  const fluxo = document.getElementById('fluxo').innerText;
  const provisoes = document.getElementById('provisoes').innerText;
  const total = document.getElementById('total').innerText;
  doc.text(fluxo, 40, 130);
  doc.text(provisoes, 40, 150);
  doc.text(total, 40, 170);

  // Tabela simples
  let y = 210;
  const rows = Array.from(document.querySelectorAll('#tabela tr'));
  rows.forEach(r=>{
    const cols = Array.from(r.querySelectorAll('td,th')).map(c=>c.innerText);
    if(cols.length){ doc.text(cols[0], 40, y); doc.text(cols[1], 340, y); y+=18; }
  });

  doc.text('Desenvolvido por Rayane Albuquerque', 40, y+30);
  doc.save('Simulador_Custo.pdf');
}

window.addEventListener('DOMContentLoaded',()=>{
  // defaults de alíquotas por regime
  const regimeSel = document.getElementById('regime');
  function setAliquotas(){
    const r = regimeSel.value;
    document.getElementById('ali_fgts').value = 8;
    document.getElementById('ali_inss').value = '';
    if(r==='Doméstico'){ document.getElementById('ali_multa').value = 3.2; }
    else{ document.getElementById('ali_multa').value = 40; }
  }
  regimeSel.addEventListener('change',setAliquotas);
  setAliquotas();
});
