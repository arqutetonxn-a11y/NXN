
/* =========================================================
   CYBER NEXIS — CENTRAL DE AVALIAÇÃO
   Arquivo: js/tests.js

   Etapas integradas:
   N0 — Fundamentos
   N1 — Competência técnica
   Perfil — Perfil de habilidades

   Integrações:
   - Firebase Authentication
   - /api/start-test
   - /api/submit-test
   - /api/test-status

   Segurança:
   - A correção oficial é feita no servidor.
   - O navegador não decide aprovação oficial.
   - O progresso local não libera o NEXUS.
========================================================= */

(() => {
    "use strict";

    if (window.__CYBER_NEXIS_TESTS_INITIALIZED__) {
        return;
    }

    window.__CYBER_NEXIS_TESTS_INITIALIZED__ = true;


    /* =====================================================
       CONFIGURAÇÕES
    ===================================================== */

    const CONFIG = {
        passingScore: 70,

        timerMinutes: {
            iniciante: 0,
            intermediario: 25
        },

        api: {
            start: "/api/start-test",
            submit: "/api/submit-test",
            status: "/api/test-status"
        },

        storage: {
            iniciante: "cyberNexis_iniciante_passed",
            intermediario: "cyberNexis_intermediario_passed",
            perfil: "cyberNexis_profile_completed",

            inicianteResult: "cyberNexis_iniciante_result",
            intermediarioResult: "cyberNexis_intermediario_result",
            perfilResult: "cyberNexis_profile_result"
        }
    };


    /* =====================================================
       BANCO DE QUESTÕES — N0
       8 questões
    ===================================================== */

    const QUESTIONS_N0 = [
        {
            question: "Qual é a função principal de um endereço IP?",
            options: [
                "Armazenar arquivos de um computador.",
                "Identificar uma interface em uma rede para permitir comunicação.",
                "Criptografar automaticamente todos os dados.",
                "Bloquear qualquer conexão externa."
            ]
        },

        {
            question: "Qual prática ajuda a proteger uma conta digital?",
            options: [
                "Usar a mesma senha em todos os serviços.",
                "Compartilhar a senha com pessoas de confiança.",
                "Usar senhas únicas, um gerenciador e autenticação multifator.",
                "Desativar todas as opções de segurança."
            ]
        },

        {
            question: "Você recebe uma mensagem suspeita solicitando seus dados. O que deve fazer?",
            options: [
                "Abrir imediatamente o link recebido.",
                "Responder informando seus dados para confirmar a identidade.",
                "Encaminhar a mensagem para todos os contatos.",
                "Verificar a solicitação por um canal oficial, sem clicar no link suspeito."
            ]
        },

        {
            question: "Ao encontrar um erro enquanto aprende uma ferramenta técnica, qual é a atitude mais adequada?",
            options: [
                "Tentar comandos aleatórios em sistemas reais.",
                "Consultar a documentação, entender o erro e praticar em ambiente seguro.",
                "Ignorar o erro e continuar sem verificar.",
                "Executar qualquer solução encontrada na internet."
            ]
        },

        {
            question: "Durante uma pesquisa, você identifica uma possível vulnerabilidade em um sistema sem autorização para testá-lo. O que fazer?",
            options: [
                "Explorar a falha para descobrir até onde consegue chegar.",
                "Tentar acessar dados para confirmar a vulnerabilidade.",
                "Não realizar testes e comunicar a descoberta por um canal apropriado.",
                "Publicar imediatamente os detalhes técnicos."
            ]
        },

        {
            question: "Você encontra dados pessoais que não são necessários para sua atividade. Como deve agir?",
            options: [
                "Copiar os dados para estudar depois.",
                "Compartilhar os dados com a equipe inteira.",
                "Guardar os dados em um dispositivo pessoal.",
                "Evitar acessar, copiar ou compartilhar e seguir o procedimento adequado."
            ]
        },

        {
            question: "Uma equipe solicita que você realize uma atividade fora do escopo autorizado. Qual é a melhor atitude?",
            options: [
                "Realizar a atividade porque foi solicitada por um colega.",
                "Verificar a autorização, não ultrapassar o escopo e pedir orientação.",
                "Executar a atividade sem registrar o ocorrido.",
                "Utilizar outra conta para evitar restrições."
            ]
        },

        {
            question: "Você percebe que cometeu um erro que pode afetar um sistema ou seus dados. O que fazer?",
            options: [
                "Apagar os registros para evitar problemas.",
                "Continuar a atividade normalmente.",
                "Interromper a ação prejudicial, comunicar o ocorrido e ajudar na contenção.",
                "Esperar alguém perceber o problema."
            ]
        }
    ];


    /* =====================================================
       BANCO DE QUESTÕES — N1
       10 questões
    ===================================================== */

    const QUESTIONS_N1 = [
        {
            question: "Um serviço funciona quando acessado pelo endereço IP, mas falha quando você utiliza o nome do domínio. O que deve investigar primeiro?",
            options: [
                "A memória RAM do servidor.",
                "A resolução DNS e a configuração de nomes.",
                "A temperatura do processador.",
                "A resolução da tela."
            ]
        },

        {
            question: "Em um sistema Linux, determinado arquivo deve ser acessível somente pelo proprietário. Qual princípio deve orientar a configuração?",
            options: [
                "Conceder permissões completas para todos.",
                "Permitir acesso administrativo a todos os usuários.",
                "Aplicar o princípio do menor privilégio.",
                "Desativar as permissões do sistema."
            ]
        },

        {
            question: "Uma aplicação recebe dados de usuários para realizar consultas ao banco de dados. Qual abordagem reduz o risco de SQL Injection?",
            options: [
                "Concatenar diretamente os dados recebidos na consulta.",
                "Confiar em qualquer dado enviado pelo navegador.",
                "Remover somente os espaços dos campos.",
                "Utilizar consultas parametrizadas e validação adequada."
            ]
        },

        {
            question: "Uma aplicação exibe conteúdo enviado por usuários. Qual prática ajuda a reduzir o risco de XSS?",
            options: [
                "Permitir qualquer conteúdo sem tratamento.",
                "Aplicar codificação de saída adequada ao contexto e sanitização quando necessária.",
                "Desativar os registros de acesso.",
                "Armazenar todo conteúdo como código executável."
            ]
        },

        {
            question: "Um sistema apresenta aumento repentino de falhas de autenticação. Qual deve ser o primeiro procedimento de análise?",
            options: [
                "Apagar todos os registros.",
                "Desativar permanentemente as contas.",
                "Analisar logs, padrões, contexto e possíveis indicadores de abuso.",
                "Ignorar os eventos até ocorrer uma invasão."
            ]
        },

        {
            question: "Uma aplicação utiliza tokens para autenticação. Qual prática é adequada?",
            options: [
                "Compartilhar os tokens em mensagens públicas.",
                "Proteger os tokens, validar sua utilização e estabelecer expiração e revogação.",
                "Armazenar tokens sem proteção em qualquer local.",
                "Utilizar um único token permanente para todos os usuários."
            ]
        },

        {
            question: "Durante um incidente, há indícios de comprometimento de uma conta. Qual é a conduta mais adequada?",
            options: [
                "Preservar informações relevantes, avaliar o impacto, conter o incidente e comunicar os responsáveis.",
                "Apagar os logs imediatamente.",
                "Divulgar os dados da conta em grupos públicos.",
                "Continuar utilizando a conta comprometida."
            ]
        },

        {
            question: "Qual prática melhora a capacidade de recuperação de um serviço após perda de dados?",
            options: [
                "Manter uma única cópia no mesmo dispositivo.",
                "Evitar testar os procedimentos de recuperação.",
                "Desativar os registros de backup.",
                "Manter backups protegidos e testar regularmente a restauração."
            ]
        },

        {
            question: "Durante um teste autorizado, você encontra outro serviço que não está incluído no escopo. O que fazer?",
            options: [
                "Testar o serviço para aproveitar a oportunidade.",
                "Interromper a atividade nesse serviço, registrar a descoberta e solicitar autorização.",
                "Tentar obter acesso administrativo.",
                "Ignorar os limites porque o teste já foi autorizado."
            ]
        },

        {
            question: "Uma ferramenta apresenta um alerta de segurança, mas ainda não há evidências suficientes para confirmar o problema. Qual é a melhor atitude?",
            options: [
                "Declarar imediatamente que houve invasão.",
                "Ignorar o alerta.",
                "Investigar o contexto, verificar evidências e documentar os resultados.",
                "Apagar o alerta para evitar notificações."
            ]
        }
    ];


    /* =====================================================
       PERFIL TÉCNICO
       5 questões
       Índices correspondem ao mapeamento do servidor:
       0 = analista
       1 = executor
       2 = colaborador
       3 = especialista
    ===================================================== */

    const PROFILE_QUESTIONS = [
        {
            question: "Qual atividade mais desperta seu interesse?",
            options: [
                "Investigar problemas e analisar evidências.",
                "Executar atividades técnicas em laboratórios autorizados.",
                "Organizar informações e colaborar com equipes.",
                "Estudar profundamente tecnologias e fundamentos."
            ]
        },

        {
            question: "Diante de um problema técnico, qual seria sua primeira contribuição?",
            options: [
                "Investigar as causas e reunir evidências.",
                "Reproduzir o problema em um ambiente controlado.",
                "Documentar o problema e organizar a comunicação.",
                "Estudar os mecanismos envolvidos em profundidade."
            ]
        },

        {
            question: "Qual atividade você gostaria de desenvolver mais?",
            options: [
                "Análise de incidentes e investigação.",
                "Prática técnica e execução de tarefas autorizadas.",
                "Documentação, planejamento e trabalho em equipe.",
                "Pesquisa e aprofundamento tecnológico."
            ]
        },

        {
            question: "Em um projeto coletivo, qual papel combina mais com você?",
            options: [
                "Analisar informações e ajudar a tomar decisões.",
                "Executar tarefas técnicas dentro do planejamento.",
                "Facilitar a comunicação e a organização.",
                "Pesquisar soluções e aprofundar os conhecimentos."
            ]
        },

        {
            question: "Qual resultado mais representa sua motivação?",
            options: [
                "Compreender o que aconteceu e por quê.",
                "Construir, testar e colocar soluções autorizadas em prática.",
                "Ajudar pessoas e equipes a trabalharem melhor.",
                "Descobrir novos conhecimentos e aperfeiçoar tecnologias."
            ]
        }
    ];


    /* =====================================================
       DESCRIÇÕES DOS PERFIS
    ===================================================== */

    const PROFILE_DESCRIPTIONS = {
        analista: {
            title: "ANALISTA",
            description:
                "Seu perfil demonstra maior afinidade com investigação, " +
                "análise de informações, identificação de problemas e " +
                "organização de evidências."
        },

        executor: {
            title: "EXECUTOR",
            description:
                "Seu perfil demonstra maior afinidade com atividades " +
                "práticas, laboratórios, execução técnica e testes " +
                "realizados dentro de ambientes autorizados."
        },

        colaborador: {
            title: "COLABORADOR",
            description:
                "Seu perfil demonstra maior afinidade com documentação, " +
                "comunicação, organização e colaboração em equipe."
        },

        especialista: {
            title: "ESPECIALISTA",
            description:
                "Seu perfil demonstra maior afinidade com pesquisa, " +
                "aprofundamento técnico, fundamentos e inovação."
        }
    };


    /* =====================================================
       ESTADO
    ===================================================== */

    const state = {
        initialized: false,

        currentLevel: null,
        questions: [],
        currentQuestion: 0,
        answers: [],

        attemptId: null,

        timer: null,
        remainingSeconds: 0,
        timedOut: false,

        submitting: false,

        status: {
            iniciante: {
                passed: false,
                completed: false
            },

            intermediario: {
                passed: false,
                completed: false
            },

            conduta: {
                completed: false,
                passed: false,
                reviewStatus: "not_started"
            },

            perfil: {
                completed: false,
                passed: false,
                profile: null
            },

            nexusEligible: false
        }
    };


    /* =====================================================
       ELEMENTOS
    ===================================================== */

    const $ = (id) => document.getElementById(id);

    const selectionSection = document.querySelector(
        ".test-selection-section"
    );


    /* =====================================================
       UTILIDADES
    ===================================================== */

    function setVisible(element, visible) {
        if (!element) return;

        element.classList.toggle("hidden", !visible);
        element.hidden = !visible;
        element.setAttribute("aria-hidden", String(!visible));
    }


    function showMessage(message) {
        const feedback = $("answerFeedback");

        if (feedback) {
            feedback.textContent = message;
            feedback.setAttribute("role", "status");
        } else {
            window.alert(message);
        }
    }


    function saveLocal(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn("Não foi possível salvar o resultado local.", error);
        }
    }


    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remaining).padStart(2, "0")
        );
    }


    function getLevelName(level) {
        const names = {
            iniciante: "N0 — FUNDAMENTOS",
            intermediario: "N1 — COMPETÊNCIA TÉCNICA",
            perfil: "PERFIL TÉCNICO"
        };

        return names[level] || "AVALIAÇÃO";
    }


    function shuffle(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [result[i], result[j]] = [result[j], result[i]];
        }

        return result;
    }


    /* =====================================================
       AUTENTICAÇÃO FIREBASE
    ===================================================== */

    async function getAuthToken() {
        const auth = window.CyberNexisAuth;

        if (!auth) {
            throw new Error(
                "Sistema de autenticação ainda não foi carregado."
            );
        }

        if (typeof auth.waitForAuthReady === "function") {
            await auth.waitForAuthReady();
        }

        if (typeof auth.isLoggedIn === "function") {
            if (!auth.isLoggedIn()) {
                throw new Error(
                    "Entre na sua conta para realizar a avaliação."
                );
            }
        }

        if (typeof auth.getIdToken !== "function") {
            throw new Error(
                "Não foi possível obter a autenticação."
            );
        }

        const token = await auth.getIdToken();

        if (!token) {
            throw new Error(
                "Sessão inválida. Entre novamente."
            );
        }

        return token;
    }


    /* =====================================================
       REQUISIÇÕES À API
    ===================================================== */

    async function apiRequest(url, body = {}) {
        const token = await getAuthToken();

        const response = await fetch(url, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify(body),
            cache: "no-store"
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error(
                "O servidor retornou uma resposta inválida."
            );
        }

        if (!response.ok || data.success === false) {
            const error = new Error(
                data.message ||
                data.error ||
                "Não foi possível concluir a operação."
            );

            error.status = response.status;
            error.data = data;

            throw error;
        }

        return data;
    }


    /* =====================================================
       CONSULTAR STATUS OFICIAL
    ===================================================== */

    async function refreshOfficialStatus() {
        try {
            const data = await apiRequest(CONFIG.api.status);

            if (!data.status) {
                throw new Error(
                    "O servidor não retornou o progresso."
                );
            }

            state.status = {
                ...state.status,
                ...data.status,

                nexusEligible:
                    data.nexusEligible === true
            };

            updateSelectionCards();
            updateNexusCard();

            return true;

        } catch (error) {
            console.warn(
                "Não foi possível atualizar o progresso oficial:",
                error.message
            );

            // Em caso de falha, não confiar em dados locais
            // para liberar novas etapas ou o NEXUS.
            state.status.nexusEligible = false;

            updateNexusCard();

            return false;
        }
    }


    /* =====================================================
       CARTÕES DE SELEÇÃO
    ===================================================== */

    function updateCard(level, unlocked, completed) {
        const card = document.querySelector(
            `[data-level="${level}"]`
        );

        const button = document.querySelector(
            `.test-start-button[data-test="${level}"]`
        );

        if (!card || !button) return;

        card.classList.toggle("locked", !unlocked);
        card.classList.toggle("available", unlocked && !completed);
        card.classList.toggle("completed", completed);

        const status = card.querySelector(
            ".test-level-status"
        );

        if (status) {
            status.textContent = completed
                ? "CONCLUÍDO"
                : unlocked
                    ? "DISPONÍVEL"
                    : "BLOQUEADO";
        }

        button.disabled = !unlocked;

        if (completed) {
            button.textContent = "Refazer avaliação";
        } else if (unlocked) {
            button.textContent = "Iniciar avaliação";
        } else {
            button.textContent = "Etapa anterior necessária";
        }
    }


    function updateSelectionCards() {
        const n0Passed =
            state.status.iniciante?.passed === true;

        const n1Passed =
            state.status.intermediario?.passed === true;

        const conductApproved =
            state.status.conduta?.completed === true &&
            state.status.conduta?.passed === true &&
            state.status.conduta?.reviewStatus === "approved";

        const profileCompleted =
            state.status.perfil?.completed === true;

        updateCard(
            "iniciante",
            true,
            n0Passed
        );

        updateCard(
            "intermediario",
            n0Passed,
            n1Passed
        );

        // O HTML atual chama esta etapa de N2,
        // mas o backend identifica o Perfil como "perfil".
        // O servidor exige revisão N2 aprovada antes dela.
        updateCard(
            "perfil",
            n1Passed && conductApproved,
            profileCompleted
        );
    }


    /* =====================================================
       CARTÃO NEXUS
    ===================================================== */

    function updateNexusCard() {
        const button = $("nexusCardButton");

        const card = document.querySelector(
            '[data-level="nexus"]'
        );

        if (!button) return;

        const eligible =
            state.status.nexusEligible === true;

        button.setAttribute(
            "aria-disabled",
            String(!eligible)
        );

        button.classList.toggle(
            "disabled",
            !eligible
        );

        if (card) {
            card.classList.toggle(
                "locked",
                !eligible
            );

            card.classList.toggle(
                "unlocked",
                eligible
            );
        }

        button.textContent = eligible
            ? "Verificar acesso"
            : "Requisitos pendentes";
    }


    /* =====================================================
       INICIAR UMA AVALIAÇÃO
    ===================================================== */

    async function startSelectedTest(level) {
        if (
            level !== "iniciante" &&
            level !== "intermediario"
        ) {
            return;
        }

        const button = document.querySelector(
            `.test-start-button[data-test="${level}"]`
        );

        if (button) {
            button.disabled = true;
            button.textContent = "Iniciando...";
        }

        try {
            await refreshOfficialStatus();

            if (
                level === "intermediario" &&
                state.status.iniciante.passed !== true
            ) {
                throw new Error(
                    "Você precisa ser aprovado no N0 antes de iniciar o N1."
                );
            }

            const result = await apiRequest(
                CONFIG.api.start,
                { level }
            );

            if (!result.attemptId) {
                throw new Error(
                    "O servidor não forneceu um identificador de tentativa."
                );
            }

            state.currentLevel = level;
            state.attemptId = result.attemptId;
            state.currentQuestion = 0;
            state.timedOut = false;
            state.submitting = false;

            state.questions = [...(
                level === "iniciante"
                    ? QUESTIONS_N0
                    : QUESTIONS_N1
            )];

            state.answers = Array(
                state.questions.length
            ).fill(null);

            openExamPanel();

            renderQuestion();

            if (level === "intermediario") {
                startTimer(
                    CONFIG.timerMinutes.intermediario * 60
                );
            }

        } catch (error) {
            showMessage(error.message);

            if (button) {
                button.disabled = false;
                button.textContent = "Iniciar avaliação";
            }
        }
    }


    /* =====================================================
       ABRIR E FECHAR PAINÉIS
    ===================================================== */

    function openExamPanel() {
        setVisible(selectionSection, false);
        setVisible($("testPanel"), true);
        setVisible($("testResult"), false);
        setVisible($("profileTest"), false);
        setVisible($("profileResult"), false);

        if ($("currentTestLevel")) {
            $("currentTestLevel").textContent =
                getLevelName(state.currentLevel);
        }

        window.scrollTo({
            top: $("testPanel")?.offsetTop || 0,
            behavior: "smooth"
        });
    }


    function backToSelection() {
        stopTimer();

        state.currentLevel = null;
        state.questions = [];
        state.answers = [];
        state.attemptId = null;
        state.submitting = false;

        setVisible($("testPanel"), false);
        setVisible($("testResult"), false);
        setVisible($("profileTest"), false);
        setVisible($("profileResult"), false);

        setVisible(selectionSection, true);

        refreshOfficialStatus();

        window.scrollTo({
            top: selectionSection?.offsetTop || 0,
            behavior: "smooth"
        });
    }


    /* =====================================================
       RENDERIZAR QUESTÃO
    ===================================================== */

    function renderQuestion() {
        const question = state.questions[
            state.currentQuestion
        ];

        if (!question) return;

        const total = state.questions.length;
        const current = state.currentQuestion + 1;

        if ($("questionCounter")) {
            $("questionCounter").textContent =
                `${String(current).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
        }

        if ($("questionText")) {
            $("questionText").textContent =
                question.question;
        }

        if ($("testProgressBar")) {
            $("testProgressBar").style.width =
                `${(current / total) * 100}%`;
        }

        if ($("answerFeedback")) {
            $("answerFeedback").textContent =
                "Selecione uma alternativa.";
        }

        const container = $("answerOptions");

        if (!container) return;

        container.innerHTML = "";

        question.options.forEach((option, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "answer-option";
            button.textContent = option;

            button.setAttribute(
                "aria-pressed",
                String(state.answers[state.currentQuestion] === index)
            );

            if (state.answers[state.currentQuestion] === index) {
                button.classList.add("selected");
            }

            button.addEventListener("click", () => {
                selectAnswer(index);
            });

            container.appendChild(button);
        });

        const nextButton = $("nextQuestion");

        if (nextButton) {
            nextButton.disabled =
                state.answers[state.currentQuestion] === null;

            nextButton.textContent =
                current === total
                    ? "Enviar avaliação"
                    : "Próxima questão →";
        }
    }


    /* =====================================================
       SELECIONAR RESPOSTA
    ===================================================== */

    function selectAnswer(index) {
        if (state.submitting || state.timedOut) return;

        state.answers[state.currentQuestion] = index;

        const options = document.querySelectorAll(
            "#answerOptions .answer-option"
        );

        options.forEach((option, optionIndex) => {
            const selected = optionIndex === index;

            option.classList.toggle(
                "selected",
                selected
            );

            option.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

        if ($("answerFeedback")) {
            $("answerFeedback").textContent =
                "Resposta selecionada.";
        }

        if ($("nextQuestion")) {
            $("nextQuestion").disabled = false;
        }
    }


    /* =====================================================
       PRÓXIMA QUESTÃO
    ===================================================== */

    function nextQuestion() {
        if (state.submitting) return;

        if (
            state.answers[state.currentQuestion] === null &&
            !state.timedOut
        ) {
            showMessage(
                "Selecione uma alternativa antes de continuar."
            );

            return;
        }

        if (
            state.currentQuestion <
            state.questions.length - 1
        ) {
            state.currentQuestion++;
            renderQuestion();

            return;
        }

        submitCurrentTest();
    }


    /* =====================================================
       CRONÔMETRO
    ===================================================== */

    function startTimer(seconds) {
        stopTimer();

        state.remainingSeconds = seconds;

        setVisible($("testTimer"), true);

        updateTimerDisplay();

        state.timer = window.setInterval(() => {
            state.remainingSeconds--;

            updateTimerDisplay();

            if (state.remainingSeconds <= 0) {
                stopTimer();

                state.timedOut = true;

                submitCurrentTest(true);
            }
        }, 1000);
    }


    function updateTimerDisplay() {
        if ($("testTimerValue")) {
            $("testTimerValue").textContent =
                formatTime(state.remainingSeconds);
        }

        const timer = $("testTimer");

        if (timer) {
            timer.classList.toggle(
                "timer-warning",
                state.remainingSeconds <= 60
            );
        }
    }


    function stopTimer() {
        if (state.timer !== null) {
            window.clearInterval(state.timer);
            state.timer = null;
        }
    }


    /* =====================================================
       ENVIAR AVALIAÇÃO AO SERVIDOR
    ===================================================== */

    async function submitCurrentTest(timedOut = false) {
        if (state.submitting) return;

        if (!state.attemptId || !state.currentLevel) {
            showMessage(
                "Não foi possível identificar esta tentativa."
            );

            return;
        }

        state.submitting = true;

        stopTimer();

        if ($("nextQuestion")) {
            $("nextQuestion").disabled = true;
            $("nextQuestion").textContent = "Enviando...";
        }

        const answers = [...state.answers];

        if (timedOut) {
            state.timedOut = true;
        }

        try {
            const result = await apiRequest(
                CONFIG.api.submit,
                {
                    level: state.currentLevel,
                    attemptId: state.attemptId,
                    answers,
                    timedOut: state.timedOut
                }
            );

            state.submitting = false;

            state.attemptId = null;

            await refreshOfficialStatus();

            showExamResult(result);

        } catch (error) {
            state.submitting = false;

            showMessage(error.message);

            if ($("nextQuestion")) {
                $("nextQuestion").disabled = false;
                $("nextQuestion").textContent =
                    "Tentar enviar novamente";
            }
        }
    }


    /* =====================================================
       RESULTADO N0 / N1
    ===================================================== */

    function showExamResult(result) {
        setVisible($("testPanel"), false);
        setVisible($("testResult"), true);

        const passed =
            result.passed === true ||
            result.attemptPassed === true;

        const percentage =
            Number(result.percentage) || 0;

        if ($("resultIcon")) {
            $("resultIcon").textContent =
                passed ? "✓" : "!";
        }

        if ($("resultTitle")) {
            $("resultTitle").textContent =
                passed
                    ? "Etapa concluída"
                    : "Avaliação não aprovada";
        }

        if ($("resultText")) {
            $("resultText").textContent =
                passed
                    ? "Você alcançou o resultado necessário nesta etapa. A aprovação oficial foi registrada pelo servidor."
                    : "Você ainda não atingiu a pontuação mínima. Revise os fundamentos e tente novamente quando estiver disponível.";
        }

        if ($("scoreValue")) {
            $("scoreValue").textContent =
                `${percentage}%`;
        }

        if ($("resultActions")) {
            $("resultActions").innerHTML = "";

            const button = document.createElement("button");

            button.type = "button";
            button.className = "btn btn-primary";
            button.textContent = "Voltar às avaliações";

            button.addEventListener(
                "click",
                backToSelection
            );

            $("resultActions").appendChild(button);
        }

        const key = state.currentLevel === "iniciante"
            ? CONFIG.storage.inicianteResult
            : CONFIG.storage.intermediarioResult;

        saveLocal(key, {
            percentage,
            passed,
            updatedAt: new Date().toISOString()
        });

        window.scrollTo({
            top: $("testResult")?.offsetTop || 0,
            behavior: "smooth"
        });
    }


    /* =====================================================
       PERFIL TÉCNICO
    ===================================================== */

    async function startProfileTest() {
        await refreshOfficialStatus();

        const conductApproved =
            state.status.conduta?.completed === true &&
            state.status.conduta?.passed === true &&
            state.status.conduta?.reviewStatus === "approved";

        if (
            state.status.intermediario?.passed !== true ||
            !conductApproved
        ) {
            showMessage(
                "O Perfil Técnico depende da aprovação no N1 e da revisão aprovada da etapa N2 de conduta."
            );

            return;
        }

        try {
            const result = await apiRequest(
                CONFIG.api.start,
                { level: "perfil" }
            );

            if (!result.attemptId) {
                throw new Error(
                    "Não foi possível iniciar o Perfil Técnico."
                );
            }

            state.currentLevel = "perfil";
            state.attemptId = result.attemptId;
            state.answers = Array(
                PROFILE_QUESTIONS.length
            ).fill(null);

            setVisible(selectionSection, false);
            setVisible($("testPanel"), false);
            setVisible($("testResult"), false);
            setVisible($("profileResult"), false);
            setVisible($("profileTest"), true);

            renderProfileQuestions();

            window.scrollTo({
                top: $("profileTest")?.offsetTop || 0,
                behavior: "smooth"
            });

        } catch (error) {
            showMessage(error.message);
        }
    }


    function renderProfileQuestions() {
        const container = $("profileQuestions");

        if (!container) return;

        container.innerHTML = "";

        PROFILE_QUESTIONS.forEach((question, questionIndex) => {
            const article = document.createElement("article");

            article.className = "profile-question";

            const number = document.createElement("span");

            number.className = "profile-question-number";
            number.textContent =
                `QUESTÃO ${String(questionIndex + 1).padStart(2, "0")}`;

            const title = document.createElement("h3");

            title.textContent = question.question;

            const options = document.createElement("div");

            options.className = "profile-options";

            question.options.forEach((option, optionIndex) => {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "profile-option";
                button.textContent = option;

                button.setAttribute(
                    "aria-pressed",
                    "false"
                );

                button.addEventListener("click", () => {
                    state.answers[questionIndex] = optionIndex;

                    const siblings = options.querySelectorAll(
                        ".profile-option"
                    );

                    siblings.forEach((sibling, index) => {
                        const selected = index === optionIndex;

                        sibling.classList.toggle(
                            "selected",
                            selected
                        );

                        sibling.setAttribute(
                            "aria-pressed",
                            String(selected)
                        );
                    });
                });

                options.appendChild(button);
            });

            article.appendChild(number);
            article.appendChild(title);
            article.appendChild(options);

            container.appendChild(article);
        });
    }


    /* =====================================================
       ENVIAR PERFIL AO SERVIDOR
    ===================================================== */

    async function finishProfile() {
        if (state.submitting) return;

        if (
            state.answers.length !== PROFILE_QUESTIONS.length ||
            state.answers.some((answer) => answer === null)
        ) {
            showMessage(
                "Responda todas as questões antes de finalizar seu perfil."
            );

            return;
        }

        if (!state.attemptId) {
            showMessage(
                "Não foi possível identificar sua tentativa."
            );

            return;
        }

        state.submitting = true;

        const button = $("finishProfile");

        if (button) {
            button.disabled = true;
            button.textContent = "Enviando...";
        }

        try {
            const result = await apiRequest(
                CONFIG.api.submit,
                {
                    level: "perfil",
                    attemptId: state.attemptId,
                    answers: [...state.answers],
                    timedOut: false
                }
            );

            state.attemptId = null;
            state.submitting = false;

            await refreshOfficialStatus();

            showProfileResult(result);

        } catch (error) {
            state.submitting = false;

            showMessage(error.message);

            if (button) {
                button.disabled = false;
                button.textContent = "Finalizar perfil";
            }
        }
    }


    /* =====================================================
       RESULTADO DO PERFIL
    ===================================================== */

    function showProfileResult(result) {
        setVisible($("profileTest"), false);
        setVisible($("profileResult"), true);

        const profile =
            PROFILE_DESCRIPTIONS[result.profile];

        if (!profile) {
            showMessage(
                "O servidor retornou um perfil desconhecido."
            );

            return;
        }

        if ($("profileTitle")) {
            $("profileTitle").textContent =
                profile.title;
        }

        if ($("profileDescription")) {
            $("profileDescription").textContent =
                profile.description;
        }

        const secretAccess = $("secretAccess");

        if (secretAccess) {
            setVisible(
                secretAccess,
                state.status.nexusEligible === true
            );
        }

        saveLocal(CONFIG.storage.perfilResult, {
            profile: result.profile,
            completed: true,
            updatedAt: new Date().toISOString()
        });

        saveLocal(
            CONFIG.storage.perfil,
            true
        );

        window.scrollTo({
            top: $("profileResult")?.offsetTop || 0,
            behavior: "smooth"
        });
    }


    /* =====================================================
       NEXUS — VERIFICAÇÃO DE CLIQUE
    ===================================================== */

    function handleNexusClick(event) {
        if (state.status.nexusEligible !== true) {
            event.preventDefault();

            showMessage(
                "Você ainda precisa concluir e obter aprovação em todas as etapas necessárias."
            );

            refreshOfficialStatus();
        }
    }


    /* =====================================================
       EVENTOS
    ===================================================== */

    function initEvents() {
        document.querySelectorAll(
            ".test-start-button[data-test]"
        ).forEach((button) => {
            button.addEventListener("click", () => {
                const level = button.dataset.test;

                if (level === "iniciante" || level === "intermediario") {
                    startSelectedTest(level);
                }

                if (level === "perfil") {
                    startProfileTest();
                }
            });
        });

        $("nextQuestion")?.addEventListener(
            "click",
            nextQuestion
        );

        $("backToTests")?.addEventListener(
            "click",
            backToSelection
        );

        $("finishProfile")?.addEventListener(
            "click",
            finishProfile
        );

        $("nexusCardButton")?.addEventListener(
            "click",
            handleNexusClick
        );
    }


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    async function init() {
        if (state.initialized) return;

        state.initialized = true;

        initEvents();

        setVisible($("testPanel"), false);
        setVisible($("testResult"), false);
        setVisible($("profileTest"), false);
        setVisible($("profileResult"), false);

        setVisible(selectionSection, true);

        updateNexusCard();

        await refreshOfficialStatus();
    }


    /* =====================================================
       INICIAR QUANDO O DOM ESTIVER PRONTO
    ===================================================== */

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            init,
            { once: true }
        );
    } else {
        init();
    }


    /* =====================================================
       API PÚBLICA DE DIAGNÓSTICO
       Não concede permissões.
    ===================================================== */

    window.CyberNexisTests = Object.freeze({
        refreshStatus: refreshOfficialStatus,
        backToSelection
    });

})();
