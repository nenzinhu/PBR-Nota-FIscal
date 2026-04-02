/**
 * Módulo: Pesos e Dimensões (PBT + Dimensoes)
 * Desenvolvido para cálculos técnicos conforme Resoluções CONTRAN.
 */

function pes_init() {
    console.log("Módulo de Pesos e Dimensões inicializado.");
}

/**
 * Troca entre abas de Peso e Dimensões
 */
function pes_switchTab(tab) {
    document.getElementById('pes-content-pbt').classList.toggle('hidden', tab !== 'pbt');
    document.getElementById('pes-content-dim').classList.toggle('hidden', tab !== 'dim');
    
    document.getElementById('tab-pes-pbt').classList.toggle('btn-primary', tab === 'pbt');
    document.getElementById('tab-pes-dim').classList.toggle('btn-primary', tab === 'dim');
    
    // Limpa infração ao trocar de contexto para evitar confusão
    document.getElementById('pes_infracao_box').classList.add('hidden');
}

/**
 * LÓGICA DE PESO (PBT)
 */
function pes_onConfigChange() {
    const select = document.getElementById('pes_config');
    const manualInput = document.getElementById('pes_limite_manual');
    if (select.value === 'MANUAL') {
        manualInput.classList.remove('hidden');
        manualInput.focus();
    } else {
        manualInput.classList.add('hidden');
    }
    pes_calcular();
}

function pes_calcular() {
    const configSelect = document.getElementById('pes_config');
    const manualInput = document.getElementById('pes_limite_manual');
    const taraInput = document.getElementById('pes_tara');
    const cargaInput = document.getElementById('pes_carga');

    let limiteLegal = configSelect.value === 'MANUAL' ? 
                      parseFloat(manualInput.value || 0) : 
                      parseFloat(configSelect.value);

    const tara = parseFloat(taraInput.value || 0);
    const cargaNF = parseFloat(cargaInput.value || 0);
    const pbtApurado = tara + cargaNF;

    const tolerancia = Math.floor(limiteLegal * 0.05);
    const limiteMax = limiteLegal + tolerancia;
    const excessoPBT = pbtApurado - limiteLegal;

    document.getElementById('res_pbt_apurado').innerText = pbtApurado.toLocaleString('pt-BR') + " kg";
    document.getElementById('res_pbt_limite').innerText = limiteLegal.toLocaleString('pt-BR') + " kg";
    document.getElementById('res_pbt_tolerancia').innerText = limiteMax.toLocaleString('pt-BR') + " kg";

    const alerta = document.getElementById('pes_alerta');
    if (pbtApurado <= 0) { alerta.classList.add('hidden'); return; }
    alerta.classList.remove('hidden');

    if (pbtApurado <= limiteMax) {
        pes_setAlerta(alerta, 'legal', "DENTRO DO LIMITE", excessoPBT > 0 ? `Excesso de ${excessoPBT}kg (dentro dos 5%)` : "Peso em conformidade.");
        document.getElementById('pes_infracao_box').classList.add('hidden');
    } else {
        pes_setAlerta(alerta, 'excesso', "EXCESSO DETECTADO!", `Excesso Total: ${excessoPBT.toLocaleString('pt-BR')} kg`);
        pes_montarInfracao('PESO', `Código: 682-31 | Art. 231, V\nLimite: ${limiteLegal}kg | Apurado: ${pbtApurado}kg\nExcesso: ${excessoPBT}kg`);
    }
}

/**
 * LÓGICA DE DIMENSÕES
 */
function pes_calcDimensoes() {
    const tipo = document.getElementById('dim_tipo');
    const larg = parseFloat(document.getElementById('dim_largura').value || 0);
    const alt = parseFloat(document.getElementById('dim_altura').value || 0);
    const comp = parseFloat(document.getElementById('dim_comprimento').value || 0);
    const eixos = parseFloat(document.getElementById('dim_entre_eixos').value || 0);
    const balMed = parseFloat(document.getElementById('dim_balanco_medido').value || 0);

    const limComp = parseFloat(tipo.value);
    const limLarg = 2.60;
    const limAlt = 4.40;
    
    // Balanço: 60% do entre-eixos, máximo 3.50m
    const limBal = Math.min(eixos * 0.6, 3.50);
    if (eixos > 0) {
        document.getElementById('dim_balanco_res').innerHTML = `Limite Balanço: <strong>${limBal.toFixed(2)}m</strong> (60% de ${eixos}m)`;
    }

    const alerta = document.getElementById('dim_alerta');
    if (larg === 0 && alt === 0 && comp === 0) { alerta.classList.add('hidden'); return; }
    alerta.classList.remove('hidden');

    let erros = [];
    if (larg > limLarg) erros.push(`Largura excedente (${larg}m > ${limLarg}m)`);
    if (alt > limAlt) erros.push(`Altura excedente (${alt}m > ${limAlt}m)`);
    if (comp > limComp) erros.push(`Comprimento excedente (${comp}m > ${limComp}m)`);
    if (balMed > limBal && eixos > 0) erros.push(`Balanço excedente (${balMed}m > ${limBal.toFixed(2)}m)`);

    if (erros.length === 0) {
        pes_setAlerta(alerta, 'legal', "DIMENSÕES LEGAIS", "Veículo dentro dos limites da Res. 210/06.");
        document.getElementById('pes_infracao_box').classList.add('hidden');
    } else {
        pes_setAlerta(alerta, 'excesso', "DIMENSÃO EXCEDENTE!", erros.join('<br>'));
        pes_montarInfracao('DIMENSÕES', `Código: 682-32 | Art. 231, IV\nMotivo: ${erros.join(', ')}\nMedida: Retenção para regularização.`);
    }
}

/**
 * Auxiliares de UI
 */
function pes_setAlerta(el, status, titulo, desc) {
    el.style.background = status === 'legal' ? "rgba(16, 185, 129, 0.15)" : "rgba(216, 42, 46, 0.15)";
    el.style.border = status === 'legal' ? "1px solid #10b981" : "1px solid #D82A2E";
    el.style.color = status === 'legal' ? "#10b981" : "#D82A2E";
    el.querySelector('[id$="_alerta_icon"]').innerText = status === 'legal' ? "✅" : "⚠️";
    el.querySelector('[id$="_alerta_titulo"]').innerText = titulo;
    el.querySelector('[id$="_alerta_desc"]').innerHTML = desc;
}

function pes_montarInfracao(tipo, detalhes) {
    const box = document.getElementById('pes_infracao_box');
    const text = document.getElementById('pes_infracao_text');
    text.innerText = `*INFRAÇÃO DETECTADA: ${tipo}*\n${detalhes}`;
    box.classList.remove('hidden');
}

function pes_copiarInfracao() {
    const text = document.getElementById('pes_infracao_text').innerText;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.querySelector('[data-click="pes_copiarInfracao()"]');
        const original = btn.innerText;
        btn.innerText = "✅ Copiado!";
        setTimeout(() => btn.innerText = original, 2000);
    });
}

// Global
window.pes_switchTab = pes_switchTab;
window.pes_onConfigChange = pes_onConfigChange;
window.pes_calcular = pes_calcular;
window.pes_calcDimensoes = pes_calcDimensoes;
window.pes_copiarInfracao = pes_copiarInfracao;

document.addEventListener('DOMContentLoaded', pes_init);
