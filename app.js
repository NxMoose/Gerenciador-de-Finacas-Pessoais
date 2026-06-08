/**
 * Gerenciador de Finanças Pessoais
 * Aplicação para controlar receitas e despesas com armazenamento local
 */

// =====================================================
// SEÇÃO 1: SELEÇÃO DE ELEMENTOS DO DOM
// =====================================================

/** Seletores do formulário de transações */
const form = document.getElementById("form-transacao");
const descricao = document.getElementById("descricao");
const valor = document.getElementById("valor");
const data = document.getElementById("data");
const tipo = document.getElementById("tipo");

/** Seletor da lista de transações */
const listaTransacoes = document.querySelector("#lista ul");

// =====================================================
// SEÇÃO 2: ESTADO DA APLICAÇÃO
// =====================================================

/** Array que armazena todas as transações da aplicação */
let transacoes = [];

// =====================================================
// SEÇÃO 3: FUNÇÕES DE ARMAZENAMENTO
// =====================================================

/**
 * Salva as transações no localStorage do navegador
 * Converte o array de transações para JSON antes de armazenar
 */
function salvarNoStorage() {
    localStorage.setItem("transacoes", JSON.stringify(transacoes));
}

/**
 * Carrega as transações do localStorage
 * Recupera os dados armazenados e os converte de JSON para array
 * Caso não existam dados, inicializa com um array vazio
 */
function carregarDoStorage() {
    const dados = localStorage.getItem("transacoes");
    transacoes = dados ? JSON.parse(dados) : [];
}

// =====================================================
// SEÇÃO 4: FUNÇÕES DE RENDERIZAÇÃO
// =====================================================

/**
 * Renderiza a lista de transações na interface
 * Limpa a lista anterior e cria novos elementos baseado no estado atual
 * Formata valores monetários e datas para o padrão brasileiro
 */
function renderizarLista() {
    listaTransacoes.innerHTML = "";

    transacoes.forEach((transacao) => {
        // Cria o elemento de linha para cada transação
        const item = document.createElement("li");

        // Determina o sinal (+/-) baseado no tipo de transação
        const sinal = transacao.tipo === "receita" ? "+" : "-";

        // Formata o valor para o padrão brasileiro (R$ com 2 casas decimais)
        const valorFormatado = transacao.valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        // Formata a data para o padrão brasileiro
        const dataFormatada = new Date(transacao.data).toLocaleDateString("pt-BR");

        // Cria um span para exibir as informações da transação
        const texto = document.createElement("span");
        texto.textContent = `${transacao.descricao} ${sinal} ${valorFormatado} (${dataFormatada})`;

        // Cria o botão de exclusão
        const botao = document.createElement("button");
        botao.textContent = "Excluir";
        botao.setAttribute("data-id", transacao.id);
        botao.addEventListener("click", () => excluirTransacao(transacao.id));

        // Adiciona os elementos ao item da lista
        item.appendChild(texto);
        item.appendChild(botao);
        listaTransacoes.appendChild(item);
    });
}

// =====================================================
// SEÇÃO 5: FUNÇÕES DE MANIPULAÇÃO DE TRANSAÇÕES
// =====================================================

/**
 * Gera um ID único para cada transação
 * Utiliza o timestamp atual (Date.now()) para garantir unicidade
 * @returns {string} ID único baseado no timestamp
 */
function gerarId() {
    return Date.now().toString();
}

/**
 * Adiciona uma nova transação ao array
 * Coleta os dados do formulário, cria um novo objeto de transação,
 * salva no localStorage, atualiza a renderização e limpa o formulário
 */
function adicionarTransacao() {
    const novaTransacao = {
        id: gerarId(),
        descricao: descricao.value.trim(),
        valor: Number(valor.value),
        data: data.value,
        tipo: tipo.value
    };

    transacoes.push(novaTransacao);
    salvarNoStorage();
    renderizarLista();
    form.reset();
}

/**
 * Remove uma transação do array pelo seu ID
 * Solicita confirmação do usuário antes de deletar
 * Atualiza o localStorage e a renderização após exclusão
 * @param {string} id - ID da transação a ser removida
 */
function excluirTransacao(id) {
    const confirmar = window.confirm("Tem certeza que deseja excluir esta transação?");

    if (!confirmar) return;

    transacoes = transacoes.filter((transacao) => transacao.id !== id);
    salvarNoStorage();
    renderizarLista();
}

// =====================================================
// SEÇÃO 6: EVENTOS
// =====================================================

/**
 * Manipula o envio do formulário
 * Valida se todos os campos foram preenchidos corretamente antes de adicionar
 * Impede o envio padrão do formulário e realiza validação customizada
 */
form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Valida cada campo do formulário
    if (
        descricao.value.trim() === "" ||
        valor.value === "" ||
        Number(valor.value) <= 0 ||
        data.value === "" ||
        tipo.value === ""
    ) {
        return;
    }

    adicionarTransacao();
});

// =====================================================
// SEÇÃO 7: INICIALIZAÇÃO
// =====================================================

/**
 * Inicializa a aplicação quando o documento está completamente carregado
 * Carrega as transações armazenadas do localStorage e renderiza a lista
 */
document.addEventListener("DOMContentLoaded", () => {
    carregarDoStorage();
    renderizarLista();
});