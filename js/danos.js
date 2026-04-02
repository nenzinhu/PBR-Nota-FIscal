/* ---------------------------------------------------------------
   DANOS INTERATIVO — ARQUITETURA LIMPA
--------------------------------------------------------------- */
window.PMRV = window.PMRV || {};

PMRV.danos = (function() {
  // Configurações de Ativos
  const CARRO_IMGS = { frontal: 'carro_frente_nobg.png', traseira: 'carro_tras_nobg.png', esquerda: 'carro_esquerda_nobg.png', direita: 'carro_direita_nobg.png' };
  
  const DAN_DIAGRAMAS = {
    carro: {
      frontal: { vb:"0 0 900 500", pontos:[ {id:'F1', label:'Capô', px:40, py:41}, {id:'F2', label:'Para-choque', px:50, py:51}, {id:'F3', label:'Para-Brisa', px:55, py:25} ] },
      traseira: { vb:"0 0 880 490", pontos:[ {id:'T1', label:'Lanterna Esq', px:29, py:55}, {id:'T2', label:'Lanterna Dir', px:71, py:55} ] }
    }
  };

  // Estado
  let danVeiculo = null;
  let danVista = 'frontal';
  let danDanos = {};
  let danVeiculosSalvos = [];

  /**
   * Prepara a tela ao entrar
   */
  function prepararTela() {
    danVeiculo = null;
    document.getElementById('dan-step-vehicle').style.display = 'block';
    document.getElementById('dan-step-diagram').style.display = 'none';
    document.getElementById('dan-step-moto360').style.display = 'none';
  }

  /**
   * Seleciona o tipo de veículo
   */
  function escolherVeiculo(v) {
    danVeiculo = v;
    danDanos = {};
    document.getElementById('dan-step-vehicle').style.display = 'none';

    if (v === 'moto') {
      document.getElementById('dan-step-moto360').style.display = 'block';
      console.log("Moto selecionada.");
    } else {
      document.getElementById('dan-step-diagram').style.display = 'block';
      renderDiagrama();
    }
  }

  function renderDiagrama() {
    const area = document.getElementById('dan-diagram-area');
    if (!area || !danVeiculo || !DAN_DIAGRAMAS[danVeiculo]) return;

    const cfg = DAN_DIAGRAMAS[danVeiculo][danVista];
    const imgUrl = CARRO_IMGS[danVista];

    area.innerHTML = `<img src="${imgUrl}" style="max-width:100%; border-radius:12px;">`;
    console.log(`Renderizando vista: ${danVista}`);
  }

  function voltarStep1() {
    prepararTela();
  }

  return {
    prepararTela,
    escolherVeiculo,
    voltarStep1
  };
})();

// Exportação Global
window.danPrepararTela = PMRV.danos.prepararTela;
window.danEscolherVeiculo = PMRV.danos.escolherVeiculo;
window.danVoltarStep1 = PMRV.danos.voltarStep1;
