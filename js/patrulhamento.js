/**
 * Módulo: Patrulhamento de Trânsito SC - EVOLUTION
 * Desenvolvido para registro rápido de infrações em lote com OCR e Persistência.
 */

let PAT_VEICULOS = [];

// Mapeamento das infrações rápidas
const PAT_QUICK_INFRACOES = {
    '518-51': { nome: 'Cinto (Condutor)', codigo: '518-51', gravidade: 'Grave', artigo: 'Art. 167' },
    '518-52': { nome: 'Cinto (Passageiro)', codigo: '518-52', gravidade: 'Grave', artigo: 'Art. 167' },
    '663-71': { nome: 'Equipam. em Desacordo', codigo: '663-71', gravidade: 'Grave', artigo: 'Art. 230, X' },
    '581-96': { nome: 'Desobedecer Agente', codigo: '581-96', gravidade: 'Grave', artigo: 'Art. 195' },
    '659-92': { nome: 'Não Licenciado/Registrado', codigo: '659-92', gravidade: 'Gravíssima', artigo: 'Art. 230, V' },
    '736-62': { nome: 'Celular (Fone/Viva-voz)', codigo: '736-62', gravidade: 'Média', artigo: 'Art. 252, VI' },
    '763-31': { nome: 'Celular (Segurar/Teclar)', codigo: '763-31', gravidade: 'Gravíssima', artigo: 'Art. 252, P.U.' },
    '596-70': { nome: 'Ultrapassar Linha Contínua', codigo: '596-70', gravidade: 'Gravíssima (5x)', artigo: 'Art. 203, V' },
    '550-90': { nome: 'Estacionar Acostamento', codigo: '550-90', gravidade: 'Leve', artigo: 'Art. 181, VII' },
    '545-23': { nome: 'Estac. Jardim Público', codigo: '545-23', gravidade: 'Grave', artigo: 'Art. 181, VIII' },
    '682-32': { nome: 'Restrição Peso/Dimensão', codigo: '682-32', gravidade: 'Grave', artigo: 'Art. 231, IV' },
    '667-00': { nome: 'Lanterna/Luz Placa Queimada', codigo: '667-00', gravidade: 'Média', artigo: 'Art. 230, XXII' },
    '658-00': { nome: 'Placa Ilegível/Sem Visib.', codigo: '658-00', gravidade: 'Gravíssima', artigo: 'Art. 230, VI' }
};

/**
 * Inicializa a tela de patrulhamento
 */
function pat_init() {
    pat_carregarCache();
    pat_atualizarDataHora();
    setInterval(pat_atualizarDataHora, 30000);
}

/**
 * Persistência: Carrega dados do LocalStorage
 */
function pat_carregarCache() {
    const salvo = localStorage.getItem('pmrv_pat_lote');
    if (salvo) {
        try {
            PAT_VEICULOS = JSON.parse(salvo);
            pat_renderizarLista();
            if (PAT_VEICULOS.length > 0) {
                const listCard = document.getElementById('pat_lista_card');
                if (listCard) listCard.classList.remove('hidden');
            }
        } catch (e) { console.error("Erro ao carregar cache de patrulhamento", e); }
    }
}

/**
 * Persistência: Salva dados no LocalStorage
 */
function pat_salvarCache() {
    localStorage.setItem('pmrv_pat_lote', JSON.stringify(PAT_VEICULOS));
}

/**
 * OCR Real com Tesseract.js
 */
async function pat_simularOCR(input) {
    if (!input.files || !input.files[0]) return;
    
    const label = input.closest('label');
    const originalText = label.innerHTML;
    label.innerHTML = "⏳ Processando Placa...";
    label.classList.add('loading');

    try {
        const result = await Tesseract.recognize(input.files[0], 'eng', {
            logger: m => console.log(m)
        });
        
        let plate = result.data.text.toUpperCase().replace(/[^A-Z0-9]/g, '');
        // Tenta encontrar um padrão de placa 7 dígitos
        const match = plate.match(/[A-Z]{3}[0-9][A-Z0-9][0-9]{2}/);
        if (match) {
            document.getElementById('pat_placa').value = match[0];
            pat_formatarPlaca(document.getElementById('pat_placa'));
            pat_setModoPlaca('manual');
            if (navigator.vibrate) navigator.vibrate(100);
        } else {
            alert("Não foi possível identificar a placa com clareza. Tente novamente ou digite manual.");
        }
    } catch (err) {
        alert("Erro no OCR: " + err.message);
    } finally {
        label.innerHTML = originalText;
        label.classList.remove('loading');
    }
}

/**
 * Atualiza campos de data e hora
 */
function pat_atualizarDataHora() {
    const dataInput = document.getElementById('pat_data');
    const horaInput = document.getElementById('pat_hora');
    if (!dataInput || !horaInput) return;

    const agora = new Date();
    dataInput.value = agora.toLocaleDateString('pt-BR');
    horaInput.value = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Formatação e Inteligência de Placa
 */
function pat_formatarPlaca(el) {
    let val = el.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (val.length > 7) val = val.substring(0, 7);
    el.value = val;

    const badge = document.getElementById('pat_placa_tipo');
    if (!badge) return;

    if (val.length === 7) {
        const isMercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(val);
        if (isMercosul) {
            badge.innerText = "MERCOSUL";
            badge.style.background = "#003399";
        } else {
            badge.innerText = "BRASIL (ANTIGA)";
            badge.style.background = "#555";
        }
    } else {
        badge.innerText = "DIGITANDO...";
        badge.style.background = "#999";
    }
}

/**
 * Seleção Rápida de Infração
 */
function pat_selectQuick(codigo) {
    const display = document.getElementById('pat_infracao_display');
    const dataInput = document.getElementById('pat_infracao_data');
    const manualBox = document.getElementById('pat_infra_manual_box');

    document.querySelectorAll('.infra-quick-card').forEach(c => c.classList.remove('active'));

    if (codigo === 'MANUAL') {
        manualBox.classList.remove('hidden');
        display.value = "Infração Manual";
        dataInput.value = "";
        document.getElementById('pat_manual_infra_nome').focus();
    } else {
        manualBox.classList.add('hidden');
        const infra = PAT_QUICK_INFRACOES[codigo];
        if (infra) {
            display.value = `${infra.nome} (${infra.codigo})`;
            dataInput.value = JSON.stringify(infra);
            const btn = document.querySelector(`[data-click="pat_selectQuick('${codigo}')"]`);
            if (btn) btn.classList.add('active');
        }
    }
}

/**
 * Gravação de Veículo no Lote
 */
function pat_salvarVeiculo() {
    const placaInput = document.getElementById('pat_placa');
    const dataInput = document.getElementById('pat_data');
    const horaInput = document.getElementById('pat_hora');
    const obsInput = document.getElementById('pat_obs');
    const infracaoDataInput = document.getElementById('pat_infracao_data');

    const placa = placaInput.value.trim();
    const data = dataInput.value;
    const hora = horaInput.value;
    const obs = obsInput.value.trim();
    
    let local = "";
    const gpsBox = document.getElementById('pat_local_gps_box');
    if (gpsBox && !gpsBox.classList.contains('hidden')) {
        local = document.getElementById('pat_local').value || "GPS Não Obtido";
    } else {
        const rod = document.getElementById('pat_manual_rodovia').value;
        const km = document.getElementById('pat_manual_km').value;
        local = `${rod}, KM ${km}`;
    }

    if (!placa || placa.length < 7) {
        alert("⚠️ Placa inválida.");
        return;
    }

    let infracaoObj = null;
    if (infracaoDataInput.value) {
        infracaoObj = JSON.parse(infracaoDataInput.value);
    } else {
        const mNome = document.getElementById('pat_manual_infra_nome').value.trim();
        const mCod = document.getElementById('pat_manual_infra_codigo').value.trim();
        if (mNome && mCod) {
            infracaoObj = { nome: mNome, codigo: mCod, artigo: "" };
        }
    }

    if (!infracaoObj) {
        alert("⚠️ Selecione a infração.");
        return;
    }

    PAT_VEICULOS.unshift({ id: Date.now(), placa, data, hora, local, obs, infracao: infracaoObj });
    pat_salvarCache();
    pat_renderizarLista();
    document.getElementById('pat_lista_card').classList.remove('hidden');
    placaInput.value = "";
    obsInput.value = "";
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
}

/**
 * UI: Renderização da Lista
 */
function pat_renderizarLista() {
    const container = document.getElementById('pat_lista_container');
    if (!container) return;
    container.innerHTML = "";

    PAT_VEICULOS.forEach((v, index) => {
        const item = document.createElement('div');
        item.className = "lote-item card-inner";
        item.style.marginBottom = "10px";
        item.style.padding = "12px";
        item.style.borderLeft = "5px solid var(--primary)";
        item.style.background = "rgba(255,255,255,0.05)";
        item.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:start;">
                <div style="flex:1">
                    <strong style="font-size:18px; color:var(--primary); font-family:monospace;">${v.placa}</strong>
                    <div style="font-size:12px; color:var(--muted); font-weight:bold;">📍 ${v.local}</div>
                    <div style="margin-top:6px; font-size:13px; color:#fff;">📑 ${v.infracao.nome}</div>
                </div>
                <button class="btn btn-sm btn-danger" onclick="pat_removerVeiculo(${index})">✕</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function pat_removerVeiculo(index) {
    if (confirm("Remover este registro?")) {
        PAT_VEICULOS.splice(index, 1);
        pat_salvarCache();
        pat_renderizarLista();
        if (PAT_VEICULOS.length === 0) document.getElementById('pat_lista_card').classList.add('hidden');
    }
}

function pat_limparTudo() {
    if (confirm("Apagar todo o lote?")) {
        PAT_VEICULOS = [];
        pat_salvarCache();
        pat_renderizarLista();
        document.getElementById('pat_lista_card').classList.add('hidden');
    }
}

function pat_gerarRelatorio() {
    if (PAT_VEICULOS.length === 0) return;
    let txt = `🚔 *PATRULHAMENTO RODOVIÁRIO - PMRv SC*\n📅 Data: ${PAT_VEICULOS[0].data}\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    PAT_VEICULOS.forEach((v, i) => {
        txt += `*${i + 1}. [${v.placa}]* às ${v.hora}\n📑 ${v.infracao.nome} (${v.infracao.codigo})\n📍 ${v.local}\n${v.obs ? `💬 Obs: ${v.obs}\n` : ''}──────────────────────────\n\n`;
    });
    txt += `_Gerado via PMRv Operacional_`;
    document.getElementById('pat_result_text').innerText = txt;
    document.getElementById('pat_result_area').classList.remove('hidden');
}

function pat_setModoPlaca(modo) {
    document.getElementById('pat_placa_manual_wrap').classList.toggle('hidden', modo !== 'manual');
    document.getElementById('pat_placa_ocr_wrap').classList.toggle('hidden', modo !== 'ocr');
    document.getElementById('btn-pat-placa-manual').classList.toggle('btn-primary', modo === 'manual');
    document.getElementById('btn-pat-placa-ocr').classList.toggle('btn-primary', modo === 'ocr');
}

function pat_setModoLocal(modo) {
    document.getElementById('pat_local_gps_box').classList.toggle('hidden', modo !== 'gps');
    document.getElementById('pat_local_manual_box').classList.toggle('hidden', modo !== 'manual');
    document.getElementById('btn-pat-local-gps').classList.toggle('btn-primary', modo === 'gps');
    document.getElementById('btn-pat-local-manual').classList.toggle('btn-primary', modo === 'manual');
}

function pat_obterGPS() {
    const localInput = document.getElementById('pat_local');
    localInput.value = "⌛ Sintonizando...";
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            localInput.value = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        },
        (err) => { alert("Erro GPS: " + err.message); },
        { enableHighAccuracy: true, timeout: 5000 }
    );
}

// Global
window.pat_init = pat_init;
window.pat_formatarPlaca = pat_formatarPlaca;
window.pat_selectQuick = pat_selectQuick;
window.pat_salvarVeiculo = pat_salvarVeiculo;
window.pat_removerVeiculo = pat_removerVeiculo;
window.pat_limparTudo = pat_limparTudo;
window.pat_gerarRelatorio = pat_gerarRelatorio;
window.pat_setModoPlaca = pat_setModoPlaca;
window.pat_setModoLocal = pat_setModoLocal;
window.pat_obterGPS = pat_obterGPS;
window.pat_simularOCR = pat_simularOCR;

document.addEventListener('DOMContentLoaded', pat_init);
