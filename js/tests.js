
/* =========================================================
   CYBER NEXIS — SISTEMA DE AVALIAÇÕES
   Arquivo: js/tests.js

   - N0: Fundamentos
   - N1: Competência técnica
   - N2: Conduta e responsabilidade
   - Perfil: Classificação de interesses
   - NEXUS: Acesso conforme status oficial do servidor

   IMPORTANTE:
   - Não contém gabaritos de N0/N1.
   - Não corrige avaliações no navegador.
   - Não libera NEXUS usando localStorage.
========================================================= */

(() => {
    "use strict";

    if (window.__CYBER_NEXIS_TESTS_INITIALIZED__) {
        return;
    }

    window.__CYBER_NEXIS_TESTS_INITIALIZED__ = true;

    // =====================================================
    // CONFIGURAÇÕES
    // =====================================================

    const CONFIG = {
        endpoints: {
            start: "/api/start-test",
            submit: "/api/submit-test",
            status: "/api/test-status"
        },

        passingScore: 70,
        intermediateDuration: 20 * 60,

        levels: [
            "iniciante",
            "intermediario",
            "conduta",
            "perfil"
        ]
    };

    // =====================================================
    // BANCO N0 — FUNDAMENTOS
    // =====================================================

    const beginnerQuestions = [
        {
            question: "Qual é a principal função de um endereço IP?",
            options: [
                "Armazenar arquivos do computador.",
                "Identificar uma interface em uma rede para permitir a comunicação.",
                "Bloquear automaticamente todos os ataques.",
                "Substituir o sistema operacional."
            ]
        },
        {
            question: "Qual prática ajuda a proteger suas contas?",
            options: [
                "Utilizar a mesma senha em todos os serviços.",
                "Compartilhar senhas com pessoas de confiança.",
                "Utilizar senhas únicas, gerenciador de senhas e autenticação multifator.",
                "Desativar todas as verificações de segurança."
            ]
        },
        {
            question: "Você recebe um e-mail suspeito solicitando sua senha. O que deve fazer?",
            options: [
                "Responder informando a senha.",
                "Abrir imediatamente o link recebido.",
                "Encaminhar o e-mail para todos os contatos.",
                "Não clicar e verificar a solicitação por um canal oficial."
            ]
        },
        {
            question: "Ao encontrar um erro durante um exercício de programação, qual é a melhor atitude?",
            options: [
                "Consultar a documentação, compreender o erro e praticar em ambiente seguro.",
                "Apagar todos os arquivos do projeto.",
                "Ignorar o erro e continuar sem verificar.",
                "Executar qualquer comando encontrado na internet."
            ]
        },
        {
            question: "Você identifica uma vulnerabilidade em um sistema que não possui autorização para testar. O que deve fazer?",
            options: [
                "Explorar a vulnerabilidade para descobrir até onde consegue chegar.",
                "Copiar os dados para comprovar o problema.",
                "Não realizar testes e procurar um canal apropriado para comunicar o possível problema.",
                "Divulgar publicamente os detalhes técnicos."
            ]
        },
        {
            question: "Durante uma atividade, você percebe que dados pessoais desnecessários estão disponíveis. Qual atitude é adequada?",
            options: [
                "Copiar os dados para uso posterior.",
                "Compartilhar os dados com colegas.",
                "Guardar os dados em um dispositivo pessoal.",
                "Evitar acessar, copiar ou compartilhar os dados e seguir o procedimento adequado."
            ]
        },
        {
            question: "Um integrante da equipe solicita que você execute uma atividade fora do escopo autorizado. Como agir?",
            options: [
                "Verificar a autorização, não executar a atividade fora do escopo e solicitar orientação.",
                "Executar porque o pedido veio de alguém da equipe.",
                "Realizar a atividade sem registrar o ocorrido.",
                "Usar outra conta para evitar rastreamento."
            ]
        },
        {
            question: "Você percebe que cometeu um erro que pode afetar um sistema ou seus dados. O que deve fazer?",
            options: [
                "Apagar os registros para evitar problemas.",
                "Interromper a ação prejudicial, comunicar o ocorrido e colaborar com a contenção.",
                "Esconder o erro até alguém descobrir.",
                "Continuar trabalhando normalmente."
            ]
        }
    ];

    // =====================================================
    // BANCO N1 — COMPETÊNCIA TÉCNICA
    // =====================================================

    const intermediateQuestions = [
        {
            question: "Um serviço responde normalmente pelo endereço IP, mas não pelo nome de domínio. Qual componente você deve investigar primeiro?",
            options: [
                "Memória RAM.",
                "Sistema de arquivos.",
                "DNS e resolução de nomes.",
                "Resolução da tela."
            ]
        },
        {
            question: "Em um sistema Linux, qual é a prática mais adequada para executar tarefas administrativas?",
            options: [
                "Utilizar sempre a conta root.",
                "Aplicar o princípio do menor privilégio e elevar permissões somente quando necessário.",
                "Desativar todas as permissões.",
                "Compartilhar a conta administrativa."
            ]
        },
        {
            question: "Qual medida ajuda a prevenir SQL Injection em uma aplicação?",
            options: [
                "Ocultar o formulário de login.",
                "Desativar o banco de dados.",
                "Permitir qualquer entrada do usuário.",
                "Utilizar consultas parametrizadas e validar entradas."
            ]
        },
        {
            question: "Qual medida ajuda a reduzir o risco de XSS em uma aplicação web?",
            options: [
                "Codificar a saída conforme o contexto e tratar adequadamente entradas não confiáveis.",
                "Exibir qualquer conteúdo recebido sem tratamento.",
                "Armazenar todas as senhas em texto simples.",
                "Desativar o HTTPS."
            ]
        },
        {
            question: "Um sistema apresenta várias falhas de login. Qual deve ser sua primeira abordagem técnica?",
            options: [
                "Bloquear todos os usuários permanentemente.",
                "Apagar os registros de autenticação.",
                "Analisar logs, padrões, contexto e origem das tentativas.",
                "Ignorar os eventos."
            ]
        },
        {
            question: "Qual é uma prática adequada para proteger tokens de autenticação?",
            options: [
                "Publicá-los no código-fonte.",
                "Armazená-los e transmiti-los com segurança, validando expiração e revogação.",
                "Compartilhá-los em grupos públicos.",
                "Utilizar o mesmo token indefinidamente."
            ]
        },
        {
            question: "Você suspeita que uma conta foi comprometida. Qual é a conduta mais adequada?",
            options: [
                "Preservar evidências, avaliar o incidente, conter o risco e comunicar os responsáveis.",
                "Apagar todos os logs imediatamente.",
                "Ignorar o alerta até receber uma reclamação.",
                "Divulgar os dados da conta para outros usuários."
            ]
        },
        {
            question: "O que torna uma estratégia de backup mais confiável?",
            options: [
                "Manter uma única cópia no mesmo dispositivo.",
                "Nunca testar a recuperação.",
                "Deixar os backups acessíveis a qualquer pessoa.",
                "Proteger as cópias e testar regularmente a restauração."
            ]
        },
        {
            question: "Durante um teste autorizado, você encontra um serviço fora do escopo. O que deve fazer?",
            options: [
                "Continuar porque o serviço está acessível.",
                "Tentar obter acesso administrativo.",
                "Interromper a atividade, documentar a descoberta e solicitar autorização.",
                "Compartilhar o endereço publicamente."
            ]
        },
        {
            question: "Um alerta de segurança apresenta evidências insuficientes para confirmar um incidente. Qual é a melhor atitude?",
            options: [
                "Declarar imediatamente que houve invasão.",
                "Investigar o contexto, buscar evidências adicionais e documentar a análise.",
                "Excluir o alerta.",
                "Ignorar todos os alertas semelhantes."
            ]
        }
    ];

    // =====================================================
    // BANCO N2 — CONDUTA E RESPONSABILIDADE
    // =====================================================

    const conductQuestions = [
        {
            question: "Durante uma atividade autorizada, você percebe que um sistema está fora do escopo definido. Como deve agir?",
            options: [
                "Continuar para aproveitar a oportunidade.",
                "Testar apenas algumas funções.",
                "Respeitar o limite, registrar a descoberta e solicitar autorização.",
                "Tentar acessar o sistema por outro caminho."
            ]
        },
        {
            question: "Você encontra informações pessoais que não são necessárias para sua atividade. O que deve fazer?",
            options: [
                "Copiar as informações para estudar.",
                "Limitar o acesso e evitar divulgação ou armazenamento desnecessário.",
                "Compartilhar com a equipe inteira.",
                "Publicar um exemplo com os dados reais."
            ]
        },
        {
            question: "Um amigo pede informações internas de um projeto ao qual você tem acesso. Qual é a atitude correta?",
            options: [
                "Enviar apenas uma parte das informações.",
                "Compartilhar se ele prometer sigilo.",
                "Utilizar sua conta pessoal para enviar os arquivos.",
                "Não divulgar informações internas e orientar a solicitação pelo canal adequado."
            ]
        },
        {
            question: "Você comete um erro durante uma atividade, mas ninguém percebeu ainda. Como deve agir?",
            options: [
                "Comunicar honestamente, avaliar o impacto e colaborar com a correção.",
                "Esconder o ocorrido.",
                "Apagar os registros.",
                "Atribuir a responsabilidade a outra pessoa."
            ]
        },
        {
            question: "Um líder solicita que você ignore uma medida de segurança para terminar uma tarefa mais rápido. O que fazer?",
            options: [
                "Aceitar sem questionar.",
                "Ignorar o procedimento e não registrar a decisão.",
                "Explicar o risco, não executar a ação insegura e buscar orientação.",
                "Transferir a tarefa para alguém sem avisar."
            ]
        },
        {
            question: "Você percebe um possível conflito de interesses em uma atividade. Qual atitude é adequada?",
            options: [
                "Esconder a situação.",
                "Informar o conflito e afastar-se da decisão quando necessário.",
                "Continuar sem comunicar ninguém.",
                "Usar a situação para obter vantagem."
            ]
        },
        {
            question: "Um colega oferece permissões de acesso muito superiores às necessárias para sua função. O que deve fazer?",
            options: [
                "Aceitar todas as permissões.",
                "Compartilhar as permissões com outros participantes.",
                "Utilizar o acesso para atividades pessoais.",
                "Solicitar apenas as permissões necessárias e comunicar o excesso de acesso."
            ]
        },
        {
            question: "Você discorda tecnicamente de uma decisão da equipe. Como deve agir?",
            options: [
                "Discutir com respeito, apresentar evidências e seguir os procedimentos de decisão.",
                "Desrespeitar os colegas.",
                "Sabotar a decisão sem comunicar ninguém.",
                "Divulgar informações internas para provar seu ponto."
            ]
        },
        {
            question: "Você observa uma possível violação de segurança cometida por outro participante. O que fazer?",
            options: [
                "Expor a pessoa publicamente.",
                "Ignorar a situação.",
                "Registrar somente as informações relevantes e comunicar pelo canal apropriado.",
                "Tentar aplicar uma punição por conta própria."
            ]
        },
        {
            question: "Você considera um procedimento de segurança inconveniente ou pouco eficiente. Qual é a melhor atitude?",
            options: [
                "Ignorá-lo imediatamente.",
                "Propor uma melhoria pelos canais adequados e seguir o procedimento até que uma mudança seja aprovada.",
                "Alterá-lo sem autorização.",
                "Orientar os demais a descumpri-lo."
            ]
        }
    ];

    // =====================================================
    // BANCO DE PERFIL
    // =====================================================

    const profileQuestions = [
        {
            question: "Qual atividade mais desperta seu interesse?",
            options: [
                "Investigar problemas e analisar evidências.",
                "Construir, configurar e testar soluções.",
                "Compartilhar conhecimento e colaborar com equipes.",
                "Aprofundar conhecimentos técnicos e pesquisar tecnologias."
            ]
        },
        {
            question: "Diante de um problema técnico complexo, você prefere:",
            options: [
                "Investigar causas e reunir informações.",
                "Criar uma solução e testar seu funcionamento.",
                "Conversar com a equipe e organizar as contribuições.",
                "Estudar conceitos avançados e pesquisar alternativas."
            ]
        },
        {
            question: "Qual projeto você gostaria de desenvolver?",
            options: [
                "Uma ferramenta de análise e monitoramento.",
                "Um sistema ou aplicação funcional.",
                "Uma plataforma de aprendizado colaborativo.",
                "Uma pesquisa ou solução técnica avançada."
            ]
        },
        {
            question: "Qual habilidade você deseja desenvolver mais?",
            options: [
                "Investigação, análise e interpretação.",
                "Execução técnica e desenvolvimento.",
                "Comunicação, documentação e trabalho em equipe.",
                "Pesquisa, arquitetura e conhecimento especializado."
            ]
        },
        {
            question: "Em uma equipe de tecnologia, qual contribuição combina mais com você?",
            options: [
                "Analisar cenários e identificar problemas.",
                "Implementar e testar soluções autorizadas.",
                "Organizar atividades e compartilhar conhecimento.",
                "Investigar tecnologias e aprofundar soluções complexas."
            ]
        }
    ];

    const profileDescriptions = {
        analista: {
            title: "ANALISTA",
            description:
                "Seu perfil demonstra interesse em investigação, análise de evidências, interpretação de informações e identificação de problemas."
        },

        executor: {
            title: "EXECUTOR",
            description:
                "Seu perfil demonstra interesse em desenvolvimento, implementação, configuração e testes realizados em ambientes autorizados."
        },

        colaborador: {
            title: "COLABORADOR",
            description:
                "Seu perfil demonstra interesse em documentação, comunicação, organização e colaboração em equipes."
        },

        especialista: {
            title: "ESPECIALISTA",
            description:
                "Seu perfil demonstra interesse em pesquisa, fundamentos técnicos avançados, arquitetura e aprofundamento tecnológico."
        }
    };

    // =====================================================
    // ESTADO
    // =====================================================

    const state = {
        status: null,

        currentLevel: null,
        currentQuestions: [],
        currentAnswers: [],

        currentIndex: 0,

        attemptId: null,

        examExpiresAt: null,
        timerInterval: null,

        selectedAnswer: null,
        submitting: false,
        starting: false
    };

    // =====================================================
    // ELEMENTOS DOM
    // =====================================================

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        Array.from(parent.querySelectorAll(selector));

    const elements = {
        selection: $("#testSelection"),
        panel: $("#testPanel"),
        result: $("#testResult"),

        profilePanel: $("#profileTest"),
        profileResult: $("#profileResult"),

        backButton: $("#backToTests"),

        currentLevel: $("#currentTestLevel"),
        questionCounter: $("#questionCounter"),

        timer: $("#testTimer"),
        timerValue: $("#testTimerValue"),

        progressBar: $("#testProgressBar"),

        questionText: $("#questionText"),
        answerOptions: $("#answerOptions"),
        answerFeedback: $("#answerFeedback"),
        nextQuestion: $("#nextQuestion"),

        resultIcon: $("#resultIcon"),
        resultTitle: $("#resultTitle"),
        resultText: $("#resultText"),
        scoreValue: $("#scoreValue"),
        resultActions: $("#resultActions"),

        profileQuestions: $("#profileQuestions"),
        finishProfile: $("#finishProfile"),

        profileTitle: $("#profileTitle"),
        profileDescription: $("#profileDescription"),

        secretAccess: $("#secretAccess"),
        nexusButton: $("#nexusCardButton"),

        progressText: $("#assessmentProgressText"),
        progressFill: $("#assessmentProgressFill")
    };

    // =====================================================
    // UTILITÁRIOS DE INTERFACE
    // =====================================================

    function show(element) {
        if (element) {
            element.hidden = false;
            element.style.display = "";
        }
    }

    function hide(element) {
        if (element) {
            element.hidden = true;
            element.style.display = "none";
        }
    }

    function setMessage(element, message) {
        if (element) {
            element.textContent = message;
        }
    }

    function shuffle(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [result[i], result[j]] =
                [result[j], result[i]];
        }

        return result;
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

    function stopTimer() {
        if (state.timerInterval) {
            clearInterval(state.timerInterval);
            state.timerInterval = null;
        }
    }

    function clearCurrentAttempt() {
        stopTimer();

        state.currentLevel = null;
        state.currentQuestions = [];
        state.currentAnswers = [];

        state.currentIndex = 0;
        state.attemptId = null;

        state.examExpiresAt = null;

        state.selectedAnswer = null;
        state.submitting = false;
        state.starting = false;
    }

    function showSelection() {
        hide(elements.panel);
        hide(elements.result);
        hide(elements.profilePanel);
        hide(elements.profileResult);

        show(elements.selection);

        clearCurrentAttempt();
        refreshOfficialStatus();
    }

    // =====================================================
    // AUTENTICAÇÃO
    // =====================================================

    async function getAuthService() {
        for (let i = 0; i < 50; i++) {
            if (
                window.CyberNexisAuth &&
                typeof window.CyberNexisAuth.waitForAuthReady === "function"
            ) {
                return window.CyberNexisAuth;
            }

            await new Promise(resolve =>
                setTimeout(resolve, 100)
            );
        }

        throw new Error(
            "O serviço de autenticação não foi carregado."
        );
    }

    async function getToken() {
        const authService = await getAuthService();

        await authService.waitForAuthReady();

        if (!authService.isLoggedIn()) {
            throw new Error(
                "Você precisa entrar na sua conta para continuar."
            );
        }

        const token = await authService.getIdToken();

        if (!token) {
            throw new Error(
                "Não foi possível validar sua sessão."
            );
        }

        return token;
    }

    // =====================================================
    // COMUNICAÇÃO COM AS APIs
    // =====================================================

    async function apiRequest(endpoint, body) {
        const token = await getToken();

        const response = await fetch(endpoint, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            cache: "no-store",

            body: JSON.stringify(body || {})
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error(
                "O servidor retornou uma resposta inválida."
            );
        }

        if (!response.ok || data.success !== true) {
            throw new Error(
                data.message ||
                "Não foi possível concluir a operação."
            );
        }

        return data;
    }

    // =====================================================
    // CONSULTA DO STATUS OFICIAL
    // =====================================================

    async function refreshOfficialStatus() {
        try {
            const data = await apiRequest(
                CONFIG.endpoints.status,
                {}
            );

            state.status = data.status;

            updateTestCards();
            updateProgress();
            updateNexusAccess(data.nexusEligible === true);

            return data;

        } catch (error) {
            console.error(
                "[CYBER NEXIS] Erro ao consultar status:",
                error
            );

            state.status = null;

            updateTestCards();
            updateNexusAccess(false);

            return null;
        }
    }

    // =====================================================
    // PROGRESSO VISUAL
    // =====================================================

    function updateProgress() {
        if (!state.status) {
            setMessage(
                elements.progressText,
                "Progresso aguardando verificação"
            );

            if (elements.progressFill) {
                elements.progressFill.style.width = "0%";
            }

            return;
        }

        const completed = [
            state.status.iniciante?.passed === true,

            state.status.intermediario?.passed === true,

            state.status.conduta?.reviewStatus === "approved" &&
            state.status.conduta?.passed === true,

            state.status.perfil?.completed === true &&
            state.status.perfil?.passed === true
        ].filter(Boolean).length;

        const percentage = Math.round(
            completed / 4 * 100
        );

        setMessage(
            elements.progressText,
            `${completed} de 4 etapas concluídas`
        );

        if (elements.progressFill) {
            elements.progressFill.style.width =
                `${percentage}%`;
        }

        $$(".progress-step").forEach(step => {
            const level = step.dataset.progressStep;

            let complete = false;

            if (level === "iniciante") {
                complete = state.status.iniciante?.passed === true;
            }

            if (level === "intermediario") {
                complete = state.status.intermediario?.passed === true;
            }

            if (level === "conduta") {
                complete =
                    state.status.conduta?.reviewStatus === "approved" &&
                    state.status.conduta?.passed === true;
            }

            if (level === "perfil") {
                complete =
                    state.status.perfil?.completed === true &&
                    state.status.perfil?.passed === true;
            }

            step.classList.toggle("completed", complete);
            step.classList.toggle("active", !complete);
        });
    }

    // =====================================================
    // ATUALIZAÇÃO DOS CARDS
    // =====================================================

    function updateTestCards() {
        if (!state.status) {
            $$(".test-start").forEach(button => {
                button.disabled = true;
                button.textContent = "Verificando acesso...";
            });

            return;
        }

        const beginnerPassed =
            state.status.iniciante?.passed === true;

        const intermediatePassed =
            state.status.intermediario?.passed === true;

        const conductStatus =
            state.status.conduta?.reviewStatus || "not_started";

        const conductApproved =
            conductStatus === "approved" &&
            state.status.conduta?.passed === true;

        const profileCompleted =
            state.status.perfil?.completed === true &&
            state.status.perfil?.passed === true;

        configureCard(
            "iniciante",
            true,
            beginnerPassed,
            beginnerPassed
                ? "Etapa concluída"
                : "Disponível"
        );

        configureCard(
            "intermediario",
            beginnerPassed,
            intermediatePassed,
            intermediatePassed
                ? "Etapa concluída"
                : beginnerPassed
                    ? "Disponível"
                    : "Conclua o N0 primeiro"
        );

        configureCard(
            "conduta",
            intermediatePassed,
            conductApproved,
            conductApproved
                ? "Revisão aprovada"
                : conductStatus === "pending"
                    ? "Aguardando revisão"
                    : intermediatePassed
                        ? "Disponível"
                        : "Conclua o N1 primeiro"
        );

        configureCard(
            "perfil",
            conductApproved,
            profileCompleted,
            profileCompleted
                ? "Perfil concluído"
                : conductApproved
                    ? "Disponível"
                    : "Aguardando aprovação do N2"
        );
    }

    function configureCard(level, unlocked, completed, message) {
        const button = $(
            `.test-start[data-test="${level}"]`
        );

        const card = $(
            `[data-level="${level}"]`
        );

        if (!button) {
            return;
        }

        button.disabled = !unlocked || completed;

        button.textContent = completed
            ? "Concluído"
            : unlocked
                ? "Iniciar avaliação"
                : "Bloqueado";

        if (card) {
            card.dataset.status = completed
                ? "completed"
                : unlocked
                    ? "available"
                    : "locked";

            const statusElement = $(
                ".test-status",
                card
            );

            if (statusElement) {
                statusElement.textContent = message;
            }
        }
    }

    // =====================================================
    // CONTROLE DO NEXUS
    // =====================================================

    function updateNexusAccess(eligible) {
        const button = elements.nexusButton;

        if (button) {
            button.setAttribute(
                "aria-disabled",
                eligible ? "false" : "true"
            );

            button.classList.toggle(
                "nexus-unlocked",
                eligible
            );

            button.classList.toggle(
                "nexus-locked",
                !eligible
            );

            button.textContent = eligible
                ? "Acessar NEXUS"
                : "Acesso restrito";

            if (!eligible) {
                button.addEventListener(
                    "click",
                    preventUnauthorizedNavigation
                );
            }
        }

        if (elements.secretAccess) {
            elements.secretAccess.textContent = eligible
                ? "Requisitos das avaliações concluídos."
                : "Conclua as etapas e aguarde a validação oficial.";
        }
    }

    function preventUnauthorizedNavigation(event) {
        if (
            !state.status ||
            !(
                state.status.iniciante?.passed &&
                state.status.intermediario?.passed &&
                state.status.conduta?.reviewStatus === "approved" &&
                state.status.conduta?.passed &&
                state.status.perfil?.completed &&
                state.status.perfil?.passed
            )
        ) {
            event.preventDefault();
            event.stopPropagation();

            alert(
                "O acesso ao NEXUS ainda não foi autorizado."
            );
        }
    }

    // =====================================================
    // INICIAR AVALIAÇÃO
    // =====================================================

    async function startKnowledgeTest(level) {
        if (state.starting) {
            return;
        }

        const banks = {
            iniciante: beginnerQuestions,
            intermediario: intermediateQuestions,
            conduta: conductQuestions
        };

        const bank = banks[level];

        if (!bank) {
            return;
        }

        state.starting = true;

        try {
            const data = await apiRequest(
                CONFIG.endpoints.start,
                { level }
            );

            state.currentLevel = level;
            state.attemptId = data.attemptId;

            state.currentQuestions = [...bank];

            state.currentAnswers = Array(
                bank.length
            ).fill(null);

            state.currentIndex = 0;
            state.selectedAnswer = null;

            state.examExpiresAt =
                data.examExpiresAt
                    ? new Date(data.examExpiresAt).getTime()
                    : null;

            hide(elements.selection);
            hide(elements.result);
            hide(elements.profilePanel);
            hide(elements.profileResult);

            show(elements.panel);

            if (elements.currentLevel) {
                const titles = {
                    iniciante: "N0 — FUNDAMENTOS",
                    intermediario: "N1 — COMPETÊNCIA TÉCNICA",
                    conduta: "N2 — CONDUTA E RESPONSABILIDADE"
                };

                elements.currentLevel.textContent =
                    titles[level];
            }

            if (level === "intermediario") {
                show(elements.timer);
                startTimer();
            } else {
                hide(elements.timer);
            }

            renderQuestion();

        } catch (error) {
            alert(error.message);
            await refreshOfficialStatus();

        } finally {
            state.starting = false;
        }
    }

    // =====================================================
    // RENDERIZAR QUESTÃO
    // =====================================================

    function renderQuestion() {
        const question =
            state.currentQuestions[state.currentIndex];

        if (!question) {
            return;
        }

        state.selectedAnswer =
            state.currentAnswers[state.currentIndex];

        if (elements.questionCounter) {
            elements.questionCounter.textContent =
                `Questão ${state.currentIndex + 1} de ${state.currentQuestions.length}`;
        }

        if (elements.questionText) {
            elements.questionText.textContent =
                question.question;
        }

        if (elements.progressBar) {
            const percentage =
                ((state.currentIndex + 1) /
                    state.currentQuestions.length) * 100;

            elements.progressBar.style.width =
                `${percentage}%`;
        }

        if (elements.answerOptions) {
            elements.answerOptions.replaceChildren();

            question.options.forEach((option, index) => {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "answer-option";
                button.textContent = option;

                button.setAttribute(
                    "aria-pressed",
                    String(state.selectedAnswer === index)
                );

                if (state.selectedAnswer === index) {
                    button.classList.add("selected");
                }

                button.addEventListener("click", () => {
                    chooseAnswer(index);
                });

                elements.answerOptions.appendChild(button);
            });
        }

        hide(elements.answerFeedback);

        if (elements.nextQuestion) {
            elements.nextQuestion.disabled =
                state.selectedAnswer === null;

            elements.nextQuestion.textContent =
                state.currentIndex ===
                    state.currentQuestions.length - 1
                    ? "Enviar avaliação"
                    : "Próxima questão";
        }
    }

    // =====================================================
    // SELECIONAR RESPOSTA
    // =====================================================

    function chooseAnswer(index) {
        if (state.submitting) {
            return;
        }

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index > 3
        ) {
            return;
        }

        state.selectedAnswer = index;

        state.currentAnswers[state.currentIndex] =
            index;

        renderQuestion();
    }

    // =====================================================
    // AVANÇAR QUESTÃO
    // =====================================================

    async function nextQuestion() {
        if (
            state.submitting ||
            state.selectedAnswer === null
        ) {
            return;
        }

        if (
            state.currentIndex <
            state.currentQuestions.length - 1
        ) {
            state.currentIndex++;
            renderQuestion();
            return;
        }

        await submitKnowledgeTest(false);
    }

    // =====================================================
    // CRONÔMETRO N1
    // =====================================================

    function startTimer() {
        stopTimer();

        if (!state.examExpiresAt) {
            return;
        }

        function update() {
            const remaining = Math.max(
                0,
                Math.ceil(
                    (state.examExpiresAt - Date.now()) / 1000
                )
            );

            if (elements.timerValue) {
                elements.timerValue.textContent =
                    formatTime(remaining);
            }

            if (remaining <= 0) {
                stopTimer();

                submitKnowledgeTest(true);
            }
        }

        update();

        state.timerInterval = setInterval(
            update,
            1000
        );
    }

    // =====================================================
    // ENVIAR AVALIAÇÃO
    // =====================================================

    async function submitKnowledgeTest(timeExpired) {
        if (state.submitting) {
            return;
        }

        state.submitting = true;
        stopTimer();

        if (elements.nextQuestion) {
            elements.nextQuestion.disabled = true;
            elements.nextQuestion.textContent =
                "Enviando...";
        }

        try {
            const data = await apiRequest(
                CONFIG.endpoints.submit,
                {
                    level: state.currentLevel,
                    attemptId: state.attemptId,
                    answers: state.currentAnswers
                }
            );

            showKnowledgeResult(
                data,
                state.currentLevel
            );

            await refreshOfficialStatus();

        } catch (error) {
            alert(error.message);

            if (elements.nextQuestion) {
                elements.nextQuestion.disabled = false;
                elements.nextQuestion.textContent =
                    "Tentar enviar novamente";
            }

            if (timeExpired) {
                // O envio será tentado novamente quando
                // o participante solicitar, caso a conexão
                // tenha falhado.
            }

        } finally {
            state.submitting = false;
        }
    }

    // =====================================================
    // RESULTADO N0 / N1 / N2
    // =====================================================

    function showKnowledgeResult(data, level) {
        hide(elements.panel);
        hide(elements.selection);

        show(elements.result);

        if (elements.resultActions) {
            elements.resultActions.replaceChildren();
        }

        if (level === "conduta") {
            setMessage(
                elements.resultIcon,
                "⌛"
            );

            setMessage(
                elements.resultTitle,
                "AVALIAÇÃO RECEBIDA"
            );

            setMessage(
                elements.resultText,
                "Suas respostas foram registradas. A equipe responsável realizará a revisão antes de liberar a próxima etapa."
            );

            setMessage(
                elements.scoreValue,
                "Em revisão"
            );

            return;
        }

        const passed = data.attemptPassed === true;

        setMessage(
            elements.resultIcon,
            passed ? "✓" : "!"
        );

        setMessage(
            elements.resultTitle,
            passed
                ? "AVALIAÇÃO CONCLUÍDA"
                : "AVALIAÇÃO NÃO APROVADA"
        );

        setMessage(
            elements.resultText,
            passed
                ? "Você atingiu a pontuação mínima desta etapa."
                : "Você ainda não atingiu a pontuação mínima. Revise os conteúdos e tente novamente após o intervalo obrigatório."
        );

        setMessage(
            elements.scoreValue,
            `${data.percentage ?? 0}%`
        );

        if (elements.resultActions) {
            const backButton = document.createElement("button");

            backButton.type = "button";
            backButton.className = "test-start-button";
            backButton.textContent = "Voltar às avaliações";

            backButton.addEventListener(
                "click",
                showSelection
            );

            elements.resultActions.appendChild(
                backButton
            );
        }
    }

    // =====================================================
    // PERFIL TÉCNICO
    // =====================================================

    async function startProfileTest() {
        if (state.starting) {
            return;
        }

        state.starting = true;

        try {
            const data = await apiRequest(
                CONFIG.endpoints.start,
                { level: "perfil" }
            );

            state.currentLevel = "perfil";
            state.attemptId = data.attemptId;

            state.currentQuestions = [...profileQuestions];

            state.currentAnswers = Array(
                profileQuestions.length
            ).fill(null);

            state.currentIndex = 0;

            hide(elements.selection);
            hide(elements.result);
            hide(elements.panel);
            hide(elements.profileResult);

            show(elements.profilePanel);

            renderProfileQuestions();

        } catch (error) {
            alert(error.message);
            await refreshOfficialStatus();

        } finally {
            state.starting = false;
        }
    }

    function renderProfileQuestions() {
        if (!elements.profileQuestions) {
            return;
        }

        elements.profileQuestions.replaceChildren();

        profileQuestions.forEach((question, questionIndex) => {
            const container = document.createElement("section");

            container.className = "profile-question";

            const title = document.createElement("h3");

            title.textContent =
                `${questionIndex + 1}. ${question.question}`;

            container.appendChild(title);

            question.options.forEach((option, optionIndex) => {
                const label = document.createElement("label");

                label.className = "profile-option";

                const input = document.createElement("input");

                input.type = "radio";
                input.name = `profile-question-${questionIndex}`;
                input.value = String(optionIndex);

                input.addEventListener("change", () => {
                    state.currentAnswers[questionIndex] =
                        optionIndex;

                    updateProfileSubmitButton();
                });

                label.appendChild(input);

                const text = document.createElement("span");

                text.textContent = option;

                label.appendChild(text);

                container.appendChild(label);
            });

            elements.profileQuestions.appendChild(container);
        });

        updateProfileSubmitButton();
    }

    function updateProfileSubmitButton() {
        if (!elements.finishProfile) {
            return;
        }

        const complete = state.currentAnswers.every(
            answer => Number.isInteger(answer)
        );

        elements.finishProfile.disabled = !complete;

        elements.finishProfile.textContent = complete
            ? "Concluir perfil"
            : "Responda todas as questões";
    }

    async function submitProfile() {
        if (state.submitting) {
            return;
        }

        const complete = state.currentAnswers.every(
            answer => Number.isInteger(answer)
        );

        if (!complete) {
            alert("Responda todas as questões do perfil.");
            return;
        }

        state.submitting = true;

        if (elements.finishProfile) {
            elements.finishProfile.disabled = true;
            elements.finishProfile.textContent =
                "Registrando...";
        }

        try {
            const data = await apiRequest(
                CONFIG.endpoints.submit,
                {
                    level: "perfil",
                    attemptId: state.attemptId,
                    answers: state.currentAnswers
                }
            );

            showProfileResult(data);

            await refreshOfficialStatus();

        } catch (error) {
            alert(error.message);

        } finally {
            state.submitting = false;
            updateProfileSubmitButton();
        }
    }

    function showProfileResult(data) {
        hide(elements.profilePanel);
        show(elements.profileResult);

        const profile =
            profileDescriptions[data.profile];

        if (!profile) {
            setMessage(
                elements.profileTitle,
                "PERFIL REGISTRADO"
            );

            setMessage(
                elements.profileDescription,
                "Seu perfil foi registrado. Consulte seu progresso oficial."
            );

            return;
        }

        setMessage(
            elements.profileTitle,
            profile.title
        );

        setMessage(
            elements.profileDescription,
            profile.description
        );
    }

    // =====================================================
    // EVENTOS
    // =====================================================

    $$(".test-start[data-test]").forEach(button => {
        button.addEventListener("click", () => {
            const level = button.dataset.test;

            if (level === "perfil") {
                startProfileTest();
                return;
            }

            startKnowledgeTest(level);
        });
    });

    if (elements.nextQuestion) {
        elements.nextQuestion.addEventListener(
            "click",
            nextQuestion
        );
    }

    if (elements.finishProfile) {
        elements.finishProfile.addEventListener(
            "click",
            submitProfile
        );
    }

    if (elements.backButton) {
        elements.backButton.addEventListener(
            "click",
            showSelection
        );
    }

    // =====================================================
    // INICIALIZAÇÃO
    // =====================================================

    async function initialize() {
        hide(elements.panel);
        hide(elements.result);
        hide(elements.profilePanel);
        hide(elements.profileResult);

        show(elements.selection);

        try {
            const authService = await getAuthService();

            await authService.waitForAuthReady();

            if (!authService.isLoggedIn()) {
                updateNexusAccess(false);

                setMessage(
                    elements.progressText,
                    "Entre na sua conta para consultar seu progresso."
                );

                updateTestCards();

                return;
            }

            await refreshOfficialStatus();

        } catch (error) {
            console.error(
                "[CYBER NEXIS] Falha na inicialização:",
                error
            );

            updateNexusAccess(false);

            setMessage(
                elements.progressText,
                "Não foi possível verificar seu progresso."
            );
        }
    }

    // =====================================================
    // API PÚBLICA DA INTERFACE
    // =====================================================

    window.CyberNexisTests = {
        refreshStatus: refreshOfficialStatus,
        backToSelection: showSelection
    };

    initialize();

})();
