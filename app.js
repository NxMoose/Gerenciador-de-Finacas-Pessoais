/**
 * Gerenciador de Finanças Pessoais
 * Aplicação modularizada para gerenciamento financeiro local sem frameworks.
 */

// =====================================================
// SEÇÃO 1: MAPEAMENTO E REFERENCIAÇÃO DO DOM
// =====================================================

const form = document.getElementById("form-transacao");
const descricao = document.getElementById("descricao");
const valor = document.getElementById("valor");
const data = document.getElementById("data");
const tipo = document.getElementById("tipo");
const categoria = document.getElementById("categoria");

const txtReceitas = document.getElementById("total-receitas");
const txtDespesas = document.getElementById("total-despesas");
const txtSaldo = document.getElementById("saldo-atual");

const botoesFiltro = document.querySelectorAll(".btn-filtro");
const filtroCategoria = document.getElementById("filtro-categoria");

const listaTransacoes = document.getElementById("lista-transacoes");

// =====================================================
// SEÇÃO 2: ESTADO INTERNO CENTRALIZADO DA APLICAÇÃO
// =====================================================

let transacoes = [];
let filtroTipo = "todas";
let categoriaFiltro = "todas";

// =====================================================
// SEÇÃO 3: PERSISTÊNCIA LOCAL (LOCAL STORAGE INTERACTION)
// =====================================================

/**
 * Serializa e persiste a lista corrente de transações no LocalStorage do navegador.
 */
function salvarNoStorage() {
    localStorage.setItem("transacoes", JSON.stringify(transacoes));
}

/**
 * Recupera e faz o parsing dos dados armazenados no LocalStorage. Trata exceções de parsing.
 */
function carregarDoStorage() {
    try {
        const dados = localStorage.getItem("transacoes");
        transacoes = dados ? JSON.parse(dados || "[]") : [];
    } catch (e) {
        transacoes = [];
    }
}

// =====================================================
// SEÇÃO 4: INTEGRAÇÃO E PROCESSAMENTO MATEMÁTICO (CÁLCULOS)
// =====================================================

/**
 * Varre a lista de estados, computa somatórios de fluxos e atualiza as classes cromáticas do visor.
 */
function calcularTotais() {
    let totalReceitas = 0;
    let totalDespesas = 0;

    transacoes.forEach(t => {
        if (t.tipo === "receita") {
            totalReceitas += t.valor;
        } else if (t.tipo === "despesa") {
            totalDespesas += t.valor;
        }
    });

    const saldo = totalReceitas - totalDespesas;

    // Formatação em Localização Monetária PT-BR
    txtReceitas.textContent = totalReceitas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    txtDespesas.textContent = totalDespesas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    txtSaldo.textContent = saldo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    // Alternância estruturada de estilos estritos no visor de saldo
    txtSaldo.classList.remove("saldo-positivo", "saldo-negativo");
    if (saldo >= 0) {
        txtSaldo.classList.add("saldo-positivo");
    } else {
        txtSaldo.classList.add("saldo-negativo");
    }
}

// =====================================================
// SEÇÃO 5: DICIONÁRIOS E MAPAS DE CONVERSÃO DE INTERFACE
// =====================================================

/**
 * Associa chaves normatizadas aos respectivos elementos de identificação visual (Emojis).
 */
function obterEmojiCategoria(cat) {
    const emojis = {
        "alimentacao": "🍔",
        "transporte": "🚗",
        "moradia": "🏠",
        "saude": "🏥",
        "lazer": "🎮",
        "outros": "📦"
    };
    return emojis[cat] || "📁";
}

/**
 * Traduz rótulos em lowercase para strings legíveis em formato visível de usuário.
 */
function obterTextoExibicaoCategoria(cat) {
    const nomes = {
        "alimentacao": "Alimentação",
        "transporte": "Transporte",
        "moradia": "Moradia",
        "saude": "Saúde",
        "lazer": "Lazer",
        "outros": "Outros"
    };
    return nomes[cat] || cat;
}

// =====================================================
// SEÇÃO 6: MOTOR DE RENDERIZAÇÃO DINÂMICA DO DOM
// =====================================================

/**
 * Filtra a coleção com base nas diretivas ativas e reconstrói ciclicamente o fragmento de lista.
 */
function renderizarLista() {
    listaTransacoes.innerHTML = "";

    // Aplicação das regras de filtragem combinada
    const transacoesFiltradas = transacoes.filter(transacao => {
        const atendeTipo = filtroTipo === "todas" || transacao.tipo === filtroTipo;
        const atendeCategoria = categoriaFiltro === "todas" || transacao.categoria === categoriaFiltro;
        return atendeTipo && atendeCategoria;
    });

    // Tratamento de interface vazia (Nenhum registro correspondente)
    if (transacoesFiltradas.length === 0) {
        const li = document.createElement("li");
        li.className = "mensagem-vazia";
        li.textContent = "Nenhuma transação encontrada.";
        listaTransacoes.appendChild(li);
        return;
    }

    // Geração procedural de nós elementares de interface
    transacoesFiltradas.forEach((transacao) => {
        const item = document.createElement("li");
        item.classList.add(transacao.tipo);

        const sinal = transacao.tipo === "receita" ? "+" : "-";
        const indicadorTipo = transacao.tipo === "receita" ? "🟢" : "🔴";
        const emojiCat = obterEmojiCategoria(transacao.categoria);
        const nomeCatVisivel = obterTextoExibicaoCategoria(transacao.categoria);

        const valorFormatado = transacao.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
        
        // Proteção contra variação de timezone local forçando hora nula nativa
        const dataObj = new Date(transacao.data + "T00:00:00");
        const dataFormatada = isNaN(dataObj.getTime())
            ? "Data inválida"
            : dataObj.toLocaleDateString("pt-BR");

        // Construção semântica limpa baseada em árvore de elementos de bloco
        const texto = document.createElement("div");
        texto.className = "transacao-info";
        texto.innerHTML = `
            <span class="indicador-tipo" aria-hidden="true">${indicadorTipo}</span>
            <strong class="categoria-item">${emojiCat} ${nomeCatVisivel}</strong>
            <span class="descricao-item">${transacao.descricao}</span>
            <span class="valor-item ${transacao.tipo}">${sinal} ${valorFormatado}</span>
            <span class="data-item">(${dataFormatada})</span>
        `;

        // Atributo imperativo de exclusão isolada por ID específico
        const botao = document.createElement("button");
        botao.textContent = "Excluir";
        botao.className = "btn-excluir";
        botao.setAttribute("data-id", transacao.id);
        botao.setAttribute("aria-label", `Excluir transação ${transacao.descricao} de ${valorFormatado}`);
        botao.addEventListener("click", () => excluirTransacao(transacao.id));

        item.appendChild(texto);
        item.appendChild(botao);
        listaTransacoes.appendChild(item);
    });
}

// =====================================================
// SEÇÃO 7: MANIPULAÇÃO LÓGICA E CRITÉRIOS DE VALIDAÇÃO
// =====================================================

/**
 * Varre coleções dinâmicas de erro purificando caixas e tags de notificação do usuário.
 */
function limparErros() {
    document.querySelectorAll(".erro").forEach(e => e.textContent = "");
}

/**
 * Executa interceptação defensiva na entrada, realiza parsing numérico de segurança e injeta dados aprovados.
 */
function adicionarTransacao(dadosBrutos) {
    limparErros();
    let temErro = false;

    const descricaoTexto = dadosBrutos.descricao.trim();
    const valorNum = parseFloat(dadosBrutos.valor);
    const dataTexto = dadosBrutos.data;
    const tipoTexto = dadosBrutos.tipo;
    const categoriaTexto = dadosBrutos.categoria;

    // Regras de validação granular assistida
    if (descricaoTexto === "") {
        document.getElementById("erro-descricao").textContent = "A descrição é obrigatória.";
        temErro = true;
    }

    if (isNaN(valorNum) || dadosBrutos.valor === "") {
        document.getElementById("erro-valor").textContent = "O valor é obrigatório.";
        temErro = true;
    } else if (valorNum <= 0) {
        document.getElementById("erro-valor").textContent = "O valor deve ser maior que zero.";
        temErro = true;
    }

    if (dataTexto === "") {
        document.getElementById("erro-data").textContent = "A data é obrigatória.";
        temErro = true;
    }

    if (tipoTexto === "") {
        document.getElementById("erro-tipo").textContent = "Selecione o tipo (Receita/Despesa).";
        temErro = true;
    }

    if (categoriaTexto === "") {
        document.getElementById("erro-categoria").textContent = "Selecione uma categoria.";
        temErro = true;
    }

    // Bloqueio preventivo caso haja sinalização de quebra de regras de integridade
    if (temErro) return false;

    // Montagem do objeto final com hash imutável UUIDv4
    const novaTransacao = {
        id: crypto.randomUUID(),
        descricao: descricaoTexto,
        valor: valorNum,
        data: dataTexto,
        tipo: tipoTexto,
        categoria: categoriaTexto
    };

    transacoes.push(novaTransacao);
    salvarNoStorage();
    
    calcularTotais();
    renderizarLista();
    form.reset();
    return true;
}

/**
 * Remove elemento estrito do array de controle baseando-se em confirmação modal de interface.
 */
function excluirTransacao(id) {
    const confirmar = window.confirm("Tem certeza que deseja excluir esta transação?");
    if (!confirmar) return;

    transacoes = transacoes.filter((transacao) => transacao.id !== id);
    salvarNoStorage();
    
    calcularTotais();
    renderizarLista();
}

// =====================================================
// SEÇÃO 8: GERENCIADORES DE EVENTOS (EVENT LISTENERS)
// =====================================================

// Interceptador global do envio do formulário principal
form.addEventListener("submit", function (event) {
    event.preventDefault();

    adicionarTransacao({
        descricao: descricao.value,
        valor: valor.value,
        data: data.value,
        tipo: tipo.value,
        categoria: categoria.value
    });
});

// Listener acoplado ao gatilho reset nativo do HTML
form.addEventListener("reset", () => {
    limparErros();
});

// Listeners dos seletores do botão de Tipo (Todas / Receitas / Despesas)
botoesFiltro.forEach(botao => {
    botao.addEventListener("click", (e) => {
        const btn = e.currentTarget;
        botoesFiltro.forEach(b => b.classList.remove("ativo"));
        btn.classList.add("ativo");
        filtroTipo = btn.dataset.filtro;
        renderizarLista();
    });
});

// Listener do elemento seletor de Categoria secundária
filtroCategoria.addEventListener("change", (e) => {
    categoriaFiltro = e.target.value;
    renderizarLista();
});

// =====================================================
// SEÇÃO 9: BOOTSTRAP / INICIALIZAÇÃO DA APLICAÇÃO
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
    carregarDoStorage();
    calcularTotais();
    renderizarLista();
});