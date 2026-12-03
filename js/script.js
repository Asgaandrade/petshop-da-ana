/**
 * SCRIPT PRINCIPAL - PETSHOP DA ANA (FASE 2)
 * Responsável por:
 * 1. Relógio em tempo real e verificação de horário de funcionamento (Função Temporal)
 * 2. Alternância de modo Alto Contraste (Acessibilidade)
 * 3. Máscaras de CPF/Telefone e validação interativa do formulário de agendamento
 */

document.addEventListener("DOMContentLoaded", () => {
    iniciarRelogioEStatus();
    configurarAcessibilidade();
    configurarFormularioAgendamento();
});

/* ==========================================================================
   1. FUNÇÃO TEMPORAL: RELÓGIO E STATUS DE FUNCIONAMENTO
   Horário de funcionamento: Segunda a Sábado, das 07:00 às 21:00
   ========================================================================== */
function iniciarRelogioEStatus() {
    const elementoRelogio = document.getElementById("relogio-tempo-real");
    const elementoStatus = document.getElementById("status-funcionamento");

    if (!elementoRelogio || !elementoStatus) return;

    function atualizarTempo() {
        const agora = new Date();
        const diaSemana = agora.getDay(); // 0 = Domingo, 1 = Segunda ... 6 = Sábado
        const hora = agora.getHours();

        // Formata data e hora no padrão brasileiro
        const dataHoraFormatada = agora.toLocaleString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });

        elementoRelogio.textContent = dataHoraFormatada;

        // Verifica se está aberto (Segunda a Sábado, entre 07h e 20h59)
        const estaAberto = diaSemana >= 1 && diaSemana <= 6 && hora >= 7 && hora < 21;

        if (estaAberto) {
            elementoStatus.textContent = "Aberto agora (07:00 às 21:00)";
            elementoStatus.className = "badge bg-success ms-2";
        } else {
            elementoStatus.textContent = "Fechado no momento (Abrimos Seg-Sáb às 07:00)";
            elementoStatus.className = "badge bg-danger ms-2";
        }
    }

    // Executa imediatamente e atualiza a cada 1 segundo (1000ms)
    atualizarTempo();
    setInterval(atualizarTempo, 1000);
}

/* ==========================================================================
   2. ACESSIBILIDADE: MODO ALTO CONTRASTE
   ========================================================================== */
function configurarAcessibilidade() {
    const btnContraste = document.getElementById("btn-alto-contraste");
    if (!btnContraste) return;

    // Mantém a preferência salva na sessão do navegador
    if (localStorage.getItem("altoContraste") === "ativo") {
        document.body.classList.add("alto-contraste");
        btnContraste.setAttribute("aria-pressed", "true");
    }

    btnContraste.addEventListener("click", () => {
        const ativo = document.body.classList.toggle("alto-contraste");
        btnContraste.setAttribute("aria-pressed", ativo ? "true" : "false");
        localStorage.setItem("altoContraste", ativo ? "ativo" : "inativo");
    });
}

/* ==========================================================================
   3. FORMULÁRIO DE CADASTRO E AGENDAMENTO (MÁSCARAS E VALIDAÇÕES)
   ========================================================================== */
function configurarFormularioAgendamento() {
    const form = document.getElementById("form-agendamento");
    if (!form) return;

    const inputCpf = document.getElementById("cpf");
    const inputTelefone = document.getElementById("telefone");
    const inputData = document.getElementById("data-agendamento");
    const radiosMetodo = document.querySelectorAll('input[name="metodoAgendamento"]');
    const avisoTelebusca = document.getElementById("aviso-telebusca");

    // Define a data mínima do calendário como o dia atual (impede datas no passado)
    const hoje = new Date().toISOString().split("T")[0];
    inputData.setAttribute("min", hoje);

    // Máscara automática de CPF: 000.000.000-00
    inputCpf.addEventListener("input", (e) => {
        let valor = e.target.value.replace(/\D/g, "");
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        e.target.value = valor;
    });

    // Máscara automática de Telefone: (00) 00000-0000
    inputTelefone.addEventListener("input", (e) => {
        let valor = e.target.value.replace(/\D/g, "");
        valor = valor.replace(/^(\d{2})(\d)/g, "($1) $2");
        valor = valor.replace(/(\d)(\d{4})$/, "$1-$2");
        e.target.value = valor;
    });

    // Exibe informativo dinâmico conforme escolha de Tele-busca ou Entrega no Local
    radiosMetodo.forEach((radio) => {
        radio.addEventListener("change", (e) => {
            if (e.target.value === "Tele-busca") {
                avisoTelebusca.classList.remove("d-none");
            } else {
                avisoTelebusca.classList.add("d-none");
            }
        });
    });

    // Submissão do formulário e exibição do resumo confirmado
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Coleta dos dados preenchidos
        const nomeCliente = document.getElementById("nome-cliente").value;
        const cpf = inputCpf.value;
        const telefone = inputTelefone.value;
        const email = document.getElementById("email").value;
        const endereco = document.getElementById("endereco").value;

        const nomePet = document.getElementById("nome-pet").value;
        const racaPet = document.getElementById("raca-pet").value;
        const idadePet = document.getElementById("idade-pet").value;

        const servico = document.querySelector('input[name="servico"]:checked').value;
        const metodo = document.querySelector('input[name="metodoAgendamento"]:checked').value;
        const data = inputData.value.split("-").reverse().join("/");
        const horario = document.getElementById("horario-agendamento").value;

        // Coleta checkboxes selecionados (cuidados especiais)
        const cuidadosSelecionados = Array.from(
            document.querySelectorAll('input[name="cuidados"]:checked')
        ).map((cb) => cb.value);

        const textoCuidados = cuidadosSelecionados.length > 0
            ? cuidadosSelecionados.join(", ")
            : "Nenhum cuidado especial informado";

        // Preenche o container de confirmação acessível na tela
        const boxConfirmacao = document.getElementById("resultado-agendamento");
        const detalhesConfirmacao = document.getElementById("detalhes-confirmacao");

        detalhesConfirmacao.innerHTML = `
            <p class="mb-1"><strong>Tutor(a):</strong> ${nomeCliente} (CPF: ${cpf})</p>
            <p class="mb-1"><strong>Contato:</strong> ${telefone} | ${email}</p>
            <p class="mb-1"><strong>Endereço:</strong> ${endereco}</p>
            <hr>
            <p class="mb-1"><strong>Pet:</strong> ${nomePet} — Raça: ${racaPet} (${idadePet} ano(s))</p>
            <p class="mb-1"><strong>Observações:</strong> ${textoCuidados}</p>
            <hr>
            <p class="mb-1"><strong>Serviço Solicitado:</strong> ${servico}</p>
            <p class="mb-1"><strong>Modalidade:</strong> ${metodo}</p>
            <p class="mb-0"><strong>Data e Horário:</strong> ${data} às ${horario}</p>
        `;

        boxConfirmacao.classList.remove("d-none");
        boxConfirmacao.focus();
    });
}