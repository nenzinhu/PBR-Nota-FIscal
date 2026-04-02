/**
 * Módulo: Referências de Rodovias (Precisão Absoluta 50m)
 * Grande Florianópolis - Base de Dados Operacional Completa
 */

const RODOVIAS_REF_DATA = {
    "SC-401": {
        nome: "Rod. José Carlos Daux (Norte da Ilha)",
        refs: [
            { km: 0, desc: "Trevo do CIC / Início da Rodovia" },
            { km: 1.2, desc: "Viaduto de acesso ao João Paulo" },
            { km: 2.5, desc: "Floripa Shopping / Tok&Stok" },
            { km: 3.8, desc: "Passeio Primavera / ACATE" },
            { km: 5.3, desc: "Trevo de Cacupé" },
            { km: 6.5, desc: "Bairro Santo Antônio de Lisboa" },
            { km: 9.2, desc: "Posto PMRv (P19) / Comando" },
            { km: 13.5, desc: "Viaduto de Ratones" },
            { km: 17.2, desc: "Trevo de Jurerê / Vargem Pequena" },
            { km: 19.3, desc: "Fim da Rodovia / Trevo de Canasvieiras" }
        ]
    },
    "SC-403": {
        nome: "Rod. Armando Calil Bulos (Ingleses)",
        refs: [
            { km: 0, desc: "Entroncamento com SC-401" },
            { km: 1.5, desc: "Viaduto de Vargem do Bom Jesus" },
            { km: 3.2, desc: "Posto de Combustível (Entrada Ingleses)" },
            { km: 6.1, desc: "Final da Rodovia / Praia dos Ingleses" }
        ]
    },
    "SC-405": {
        nome: "Rod. Francisco Magno Vieira (Sul da Ilha)",
        refs: [
            { km: 0, desc: "Trevo da Seta / Início" },
            { km: 1.8, desc: "Trevo do Novo Aeroporto" },
            { km: 3.5, desc: "Trevo do Rio Tavares" },
            { km: 5.2, desc: "Elevado do Rio Tavares" }
        ]
    },
    "SC-406": {
        nome: "Rod. Admar Gonzaga / Barra da Lagoa",
        refs: [
            { km: 0, desc: "Itacorubi (Início)" },
            { km: 2.5, desc: "Mirante do Morro da Lagoa" },
            { km: 4.8, desc: "Centrinho da Lagoa" },
            { km: 10.5, desc: "Barra da Lagoa" }
        ]
    },
    "SC-281": {
        nome: "Rod. Beira-Rio / Antônio Carlos",
        refs: [
            { km: 0, desc: "Entroncamento BR-101 (São José)" },
            { km: 6.8, desc: "Hospital Custódio (Colônia Santana)" },
            { km: 18.2, desc: "Centro de Antônio Carlos" }
        ]
    },
    "SC-407": {
        nome: "Rod. Biguaçu / Antônio Carlos",
        refs: [
            { km: 0, desc: "Entroncamento BR-101 (Biguaçu)" },
            { km: 15.0, desc: "Centro de Antônio Carlos" }
        ]
    }
};

/**
 * Lógica de Localização com Régua de 50 metros
 */
function ref_localizar() {
    const rodKey = document.getElementById('ref_rodovia').value;
    const rawVal = document.getElementById('ref_km').value.replace(',', '.');
    const kmVal = parseFloat(rawVal);
    
    if (isNaN(kmVal)) {
        alert("Por favor, digite um KM válido.");
        return;
    }

    const rodData = RODOVIAS_REF_DATA[rodKey];
    if (!rodData) {
        alert("Dados desta rodovia ainda não cadastrados.");
        return;
    }

    let anterior = null;
    let proximo = null;
    const refsSorted = [...rodData.refs].sort((a, b) => a.km - b.km);

    for (let i = 0; i < refsSorted.length; i++) {
        if (refsSorted[i].km <= kmVal) {
            anterior = refsSorted[i];
        }
        if (refsSorted[i].km > kmVal) {
            proximo = refsSorted[i];
            break;
        }
    }

    const resBox = document.getElementById('ref_result_box');
    document.getElementById('ref_res_rod').innerText = rodKey;
    document.getElementById('ref_res_km').innerText = " • KM " + kmVal.toFixed(3).replace('.', ',');

    let msgDist = "";
    let descRef = "";

    // 🎯 LÓGICA DE PRECISÃO ABSOLUTA 50M
    const diffAnt = anterior ? (kmVal - anterior.km) : 999;
    
    if (anterior && Math.abs(diffAnt) < 0.010) { // Tolerância de 10 metros para considerar "NO PONTO"
        descRef = anterior.desc;
        msgDist = "📍 Você está EXATAMENTE neste ponto de referência.";
    } else {
        if (anterior && proximo) {
            const metrosAnt = Math.round(diffAnt * 1000);
            const metrosProx = Math.round((proximo.km - kmVal) * 1000);
            descRef = `${anterior.desc} ↔️ ${proximo.desc}`;
            msgDist = `📏 Você está a **${metrosAnt}m** após o(a) ${anterior.desc}.<br>🔭 Faltam **${metrosProx}m** para chegar em: ${proximo.desc}.`;
        } else if (anterior) {
            const metros = Math.round(diffAnt * 1000);
            descRef = anterior.desc;
            msgDist = `📏 Você está a **${metros}m** após o último marco (Crescente).`;
        } else if (proximo) {
            const metros = Math.round((proximo.km - kmVal) * 1000);
            descRef = proximo.desc;
            msgDist = `📏 Você está a **${metros}m** antes do primeiro marco (Decrescente).`;
        }
    }

    document.getElementById('ref_res_desc').innerHTML = descRef;
    document.getElementById('ref_res_dist').innerHTML = msgDist;
    
    // Verificador de Métrica de 50 metros
    const metrosTotais = Math.round(kmVal * 1000);
    if (metrosTotais % 50 === 0) {
        document.getElementById('ref_res_obs').innerHTML = "🎯 <strong>METRAGEM EXATA:</strong> Este KM coincide com um marco de 50 metros.";
    } else {
        document.getElementById('ref_res_obs').innerText = "Rodovia: " + rodData.nome;
    }

    resBox.classList.remove('hidden');
    resBox.scrollIntoView({ behavior: 'smooth' });
}

window.ref_localizar = ref_localizar;
