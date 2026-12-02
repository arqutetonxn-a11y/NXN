
/* =========================================================
   CYBER NEXIS — ASSESSMENT CENTER
   Arquivo: js/tests.js

   - N0: fundamentos
   - N1: competência técnica
   - N2: conduta / revisão humana
   - PR: perfil técnico

   Gabaritos N0 e N1 ficam no servidor.
========================================================= */

"use strict";

(() => {
    if (window.__CYBER_NEXIS_TESTS_INITIALIZED__) return;
    window.__CYBER_NEXIS_TESTS_INITIALIZED__ = true;

    const CONFIG = {
        passingScore: 70,
        n1TimeSeconds: 20 * 60,

        endpoints: {
            start: "/api/start-test",
            submit: "/api/submit-test",
            status: "/api/test-status"
        },

        levels: {
            iniciante: "N0 — FUNDAMENTOS",
            intermediario: "N1 — COMPETÊNCIA TÉCNICA",
            conduta: "N2 — CONDUTA",
            perfil: "PERFIL TÉCNICO"
        },

        cacheKeys: {
            iniciante: "cyberNexis_iniciante_passed",
            intermediario: "cyberNexis_intermediario_passed",
            conduta: "cyberNexis_conduta_completed",
            perfil: "cyberNexis_profile_completed"
        }
    };

    /* =====================================================
       QUESTÕES N0 — FUNDAMENTOS
    ===================================================== */

    const beginnerQuestions = [
        {
            question: "Qual é a função de um endereço IP?",
            options: [
                "Criptografar automaticamente todos os arquivos",
                "Identificar uma interface/dispositivo para comunicação em rede",
                "Substituir a senha de uma conta",
                "Impedir qualquer ataque digital"
            ],
            explanation:
                "Endereços IP permitem identificar interfaces na comunicação entre redes."
        },
        {
            question: "Qual é a melhor prática para proteger uma conta?",
            options: [
                "Reutilizar a mesma senha em todos os serviços",
                "Compartilhar a senha com pessoas de confiança",
                "Utilizar senhas únicas e MFA",
                "Desativar os controles de autenticação"
            ],
            explanation:
                "Senhas únicas, gerenciadores de senha e MFA reduzem riscos de comprometimento."
        },
        {
            question: "Você recebe uma mensagem suspeita pedindo para entrar em sua conta por um link. O que fazer?",
            options: [
                "Clicar rapidamente para evitar bloqueio",
                "Responder enviando sua senha",
                "Encaminhar o link para todos",
                "Verificar pelo canal oficial sem usar o link suspeito"
            ],
            explanation:
                "Verifique solicitações por canais oficiais e não forneça credenciais por links suspeitos."
        },
        {
            question: "Ao encontrar um erro durante o aprendizado, qual é a melhor atitude?",
            options: [
                "Ignorar o erro e continuar sem entender",
                "Consultar documentação, estudar o erro e usar ambiente seguro",
                "Tentar em sistemas de terceiros",
                "Apagar todas as evidências"
            ],
            explanation:
                "Estudo, documentação e ambientes seguros ajudam a compreender e corrigir erros."
        },
        {
            question: "Você percebe uma possível vulnerabilidade em um sistema sem autorização para testar. O que deve fazer?",
            options: [
                "Explorar para confirmar até onde consegue chegar",
                "Copiar dados para provar o problema",
                "Não realizar testes e buscar canal responsável de reporte",
                "Publicar informações privadas"
            ],
            explanation:
                "Não teste sistemas fora do escopo autorizado. Utilize canais responsáveis de reporte."
        },
        {
            question: "Você encontrou dados pessoais que não são necessários para sua atividade. O que fazer?",
            options: [
                "Copiar para analisar depois",
                "Compartilhar com o grupo",
                "Guardar em seu dispositivo",
                "Evitar acessar, copiar ou compartilhar e comunicar o ocorrido"
            ],
            explanation:
                "Dados pessoais devem ser protegidos e acessados somente quando necessários e autorizados."
        },
        {
            question: "A equipe pede para realizar uma atividade fora do escopo autorizado. Qual atitude é correta?",
            options: [
                "Confirmar a autorização, respeitar os limites e solicitar orientação",
                "Realizar porque alguém da equipe pediu",
                "Fazer escondido",
                "Ignorar as regras"
            ],
            explanation:
                "A autorização e o escopo devem ser respeitados, mesmo diante de pressão."
        },
        {
            question: "Você percebe que seu erro pode afetar um sistema ou dados. O que fazer?",
            options: [
                "Esconder para evitar consequências",
                "Continuar para terminar rapidamente",
                "Interromper a ação, comunicar e ajudar a conter o impacto",
                "Apagar os registros"
            ],
            explanation:
                "Interromper, comunicar e conter o impacto ajuda a reduzir danos."
        }
    ];

    /* =====================================================
       QUESTÕES N1 — COMPETÊNCIA TÉCNICA
    ===================================================== */

    const intermediateQuestions = [
        {
            question: "Um sistema funciona acessando o IP, mas falha ao usar o domínio. Qual área deve ser investigada primeiro?",
            options: [
                "Memória RAM",
                "Resolução DNS",
                "Monitor",
                "Teclado"
            ],
            explanation:
                "A resolução DNS relaciona nomes de domínio aos endereços utilizados na comunicação."
        },
        {
            question: "Em Linux, qual princípio deve orientar permissões de arquivos e diretórios?",
            options: [
                "Todos devem ter acesso total",
                "Permissões devem ser removidas de todos",
                "Menor privilégio: conceder somente o necessário",
                "Usar sempre permissões administrativas"
            ],
            explanation:
                "O princípio do menor privilégio limita acessos ao mínimo necessário."
        },
        {
            question: "Uma aplicação recebe dados do usuário e utiliza esses dados em uma consulta ao banco. Qual prática ajuda a reduzir SQL Injection?",
            options: [
                "Concatenar diretamente os dados",
                "Desativar autenticação",
                "Exibir todas as informações do banco",
                "Utilizar consultas parametrizadas e validação adequada"
            ],
            explanation:
                "Consultas parametrizadas separam dados fornecidos pelo usuário da estrutura SQL."
        },
        {
            question: "Uma aplicação exibe conteúdo enviado por usuários. Qual prática ajuda a reduzir XSS?",
            options: [
                "Exibir qualquer conteúdo sem tratamento",
                "Aplicar codificação de saída contextual e tratamento apropriado",
                "Desativar logs",
                "Permitir scripts em todas as entradas"
            ],
            explanation:
                "Codificação contextual e tratamento adequado ajudam a impedir execução de conteúdo não confiável."
        },
        {
            question: "O sistema registra aumento de falhas de autenticação. Qual é uma resposta inicial adequada?",
            options: [
                "Apagar os logs",
                "Ignorar os eventos",
                "Investigar logs, padrões, contexto e aplicar procedimento de resposta",
                "Compartilhar os registros publicamente"
            ],
            explanation:
                "Logs e contexto ajudam a investigar eventos e orientar a resposta."
        },
        {
            question: "Tokens de sessão devem ser tratados como:",
            options: [
                "Credenciais sensíveis, protegidas e sujeitas a expiração/revogação",
                "Informações públicas",
                "Dados que podem ser compartilhados",
                "Itens sem importância para segurança"
            ],
            explanation:
                "Tokens podem conceder acesso e devem ser protegidos como credenciais."
        },
        {
            question: "Uma conta pode ter sido comprometida. Qual é uma resposta responsável?",
            options: [
                "Preservar informações relevantes, avaliar, conter e comunicar",
                "Apagar todos os registros",
                "Ignorar e esperar",
                "Publicar os dados envolvidos"
            ],
            explanation:
                "Resposta a incidentes exige preservação de evidências, avaliação, contenção e comunicação."
        },
        {
            question: "Qual medida contribui para a recuperação após perda ou indisponibilidade de dados?",
            options: [
                "Não manter cópias",
                "Confiar somente no computador principal",
                "Desativar recuperação",
                "Manter backups protegidos e testar restauração"
            ],
            explanation:
                "Backups protegidos e testes de restauração ajudam a garantir recuperação."
        },
        {
            question: "Durante um teste autorizado, você encontra um serviço fora do escopo. O que fazer?",
            options: [
                "Testar imediatamente",
                "Interromper, documentar de forma apropriada e solicitar autorização",
                "Acessar dados",
                "Expandir o escopo por conta própria"
            ],
            explanation:
                "Descobertas fora do escopo não autorizam testes adicionais."
        },
        {
            question: "Um alerta técnico ainda não possui evidências suficientes. Qual atitude é adequada?",
            options: [
                "Declarar incidente confirmado",
                "Ignorar o alerta",
                "Investigar contexto, documentar evidências e seguir procedimento",
                "Publicar a suspeita"
            ],
            explanation:
                "Alertas devem ser investigados e documentados antes de conclusões."
        }
    ];

    /* =====================================================
       QUESTÕES N2 — CONDUTA E RESPONSABILIDADE

       Não é detector de intenção criminosa.
       Respostas podem exigir análise humana contextual.
    ===================================================== */

    const conductQuestions = [
        {
            question: "Durante uma atividade autorizada, você encontra um sistema fora do escopo.",
            options: [
                "Testar para descobrir se há falhas",
                "Continuar se não houver supervisão",
                "Respeitar o limite, registrar a descoberta e pedir autorização",
                "Compartilhar o acesso com outras pessoas"
            },
            explanation:
                "Limites de autorização devem ser respeitados e alterações de escopo precisam ser aprovadas."
        },
        {
            question: "Você tem acesso a dados pessoais desnecessários para sua tarefa.",
            options: [
                "Copiar para estudo",
                "Limitar o acesso e seguir o procedimento de privacidade",
                "Enviar ao grupo",
                "Guardar em conta pessoal"
            },
            explanation:
                "Privacidade exige minimização, acesso limitado e uso adequado dos dados."
        },
        {
            question: "Um amigo pede informações internas de um projeto.",
            options: [
                "Enviar por mensagem",
                "Mostrar capturas de tela",
                "Dar acesso temporário",
                "Não divulgar e indicar canal apropriado"
            ],
            explanation:
                "Informações internas devem ser compartilhadas somente com pessoas autorizadas."
        },
        {
            question: "Você comete um erro que ainda não foi percebido pela equipe.",
            options: [
                "Comunicar honestamente, avaliar o impacto e ajudar a corrigir",
                "Esconder",
                "Apagar registros",
                "Culpar outra pessoa"
            ],
            explanation:
                "Comunicação honesta permite corrigir problemas e reduzir impactos."
        },
        {
            question: "Um líder pede para ignorar uma regra de segurança.",
            options: [
                "Obedecer sem questionar",
                "Executar em segredo",
                "Explicar o risco, não realizar a ação insegura e buscar orientação",
                "Apagar a regra"
            ],
            explanation:
                "Pressão hierárquica não substitui autorização nem procedimentos de segurança."
        },
        {
            question: "Você percebe um possível conflito de interesses.",
            options: [
                "Ocultar o conflito",
                "Informar e solicitar orientação sobre como agir imparcialmente",
                "Usar a situação em benefício próprio",
                "Compartilhar informações restritas"
            ],
            explanation:
                "Transparência ajuda a identificar e administrar conflitos de interesses."
        },
        {
            question: "Você recebeu acessos maiores do que precisa.",
            options: [
                "Utilizar todos",
                "Compartilhar com colegas",
                "Guardar para uso futuro",
                "Solicitar ajuste e utilizar somente o necessário"
            ],
            explanation:
                "Acesso excessivo deve ser corrigido e o princípio do menor privilégio aplicado."
        },
        {
            question: "Você discorda tecnicamente de alguém da equipe.",
            options: [
                "Discutir com respeito, evidências e procedimentos",
                "Atacar a pessoa",
                "Sabotar o trabalho",
                "Ocultar informações"
            ],
            explanation:
                "Divergências devem ser tratadas com respeito e evidências."
        },
        {
            question: "Você observa uma situação que pode violar regras ou colocar dados em risco.",
            options: [
                "Publicar nomes e dados",
                "Confrontar sem contexto",
                "Registrar somente informações relevantes e reportar pelo canal apropriado",
                "Ignorar sempre"
            ],
            explanation:
                "Reporte responsável evita exposição desnecessária e ajuda a avaliar o risco."
        },
        {
            question: "Uma regra parece inconveniente para uma tarefa.",
            options: [
                "Ignorá-la",
                "Seguir a regra vigente e propor melhoria pelo processo adequado",
                "Alterá-la por conta própria",
                "Pedir a alguém para escondê-la"
            ],
            explanation:
                "Procedimentos vigentes devem ser respeitados até que uma mudança seja aprovada."
        }
    ];

    /* =====================================================
       PERFIL TÉCNICO
    ===================================================== */

    const profileQuestions = [
        {
            question: "Em um laboratório autorizado, qual atividade mais combina com você?",
            options: [
                "Investigar evidências e entender causas",
                "Testar hipóteses dentro do escopo",
                "Documentar e comunicar descobertas",
                "Estudar profundamente a tecnologia"
            ]
        },
        {
            question: "Qual atividade desperta mais interesse?",
            options: [
                "Análise de logs e eventos",
                "Laboratórios e desafios técnicos autorizados",
                "Relatórios e trabalho em equipe",
                "Arquitetura e fundamentos avançados"
            ]
        },
        {
            question: "Como prefere contribuir em um projeto?",
            options: [
                "Analisar problemas e informações",
                "Implementar ou executar tarefas",
                "Organizar, documentar e colaborar",
                "Pesquisar e aprofundar conhecimentos"
            ]
        },
        {
            question: "Qual tipo de aprendizado mais combina com você?",
            options: [
                "Investigar casos e compreender evidências",
                "Praticar em ambientes de laboratório",
                "Aprender em grupo e compartilhar conhecimento",
                "Estudar teoria e arquitetura em profundidade"
            ]
        },
        {
            question: "Qual área gostaria de desenvolver primeiro?",
            options: [
                "Análise e investigação",
                "Execução técnica em ambientes autorizados",
                "Colaboração e documentação",
                "Especialização e pesquisa"
            ]
        }
    ];

    const profileTypes = [
        "analista",
        "executor",
        "colaborador",
        "especialista"
    ];

    const profileDescriptions = {
        analista: {
            title: "ANALISTA",
            description:
                "Seu perfil demonstra preferência por investigação, análise de evidências, compreensão de problemas e avaliação de informações."
        },
        executor: {
            title: "EXECUTOR",
            description:
                "Seu perfil demonstra preferência por atividades práticas, implementação, testes em laboratórios autorizados e resolução de problemas."
        },
        colaborador: {
            title: "COLABORADOR",
            description:
                "Seu perfil demonstra preferência por comunicação, documentação, organização, cooperação e trabalho em equipe."
        },
        especialista: {
            title: "ESPECIALISTA",
            description:
                "Seu perfil demonstra preferência por aprofundamento, pesquisa, fundamentos e estudo de tecnologias."
        }
    };

    /* =====================================================
       ESTADO
    ===================================================== */

    const state = {
        status: {},
        currentLevel: null,
        questions: [],
        questionIndex: 0,
        answers: [],
        selectedAnswer: null,
        attemptId: null,

        profileAnswers: [],

        isStarting: false,
        isSubmitting: false,

        timerInterval: null,
        timerRemaining: 0
    };

    const $ = (id) => document.getElementById(id);

    const all = (selector) =>
        Array.from(document.querySelectorAll(selector));

    /* =====================================================
       UTILITÁRIOS
    ===================================================== */

    function setVisible(element, visible) {
        if (!element) return;

        element.hidden = !visible;
        element.classList.toggle("hidden", !visible);
    }

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function cacheValue(key, value) {
        try {
            localStorage.setItem(key, String(value));
        } catch (error) {
            // Cache não é requisito de segurança.
        }
    }

    async function getToken() {
        const auth = window.CyberNexisAuth;

        if (!auth || typeof auth.getIdToken !== "function") {
            throw new Error("Entre em sua conta para continuar.");
        }

        const token = await auth.getIdToken();

        if (!token) {
            throw new Error("Sessão inválida. Entre novamente.");
        }

        return token;
    }

    async function apiRequest(url, body = {}) {
        const token = await getToken();

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });

        let data;

        try {
            data = await response.json();
        } catch (error) {
            throw new Error("Resposta inválida do servidor.");
        }

        if (!response.ok || data.success !== true) {
            throw new Error(
                data?.message ||
                data?.error ||
                "Não foi possível concluir a operação."
            );
        }

        return data;
    }

    function showMessage(message) {
        const feedback = $("answerFeedback");

        if (feedback && !$("testPanel").hidden) {
            feedback.textContent = message;
            feedback.className = "warning";
        } else {
            alert(message);
        }
    }

    function stopTimer() {
        if (state.timerInterval) {
            clearInterval(state.timerInterval);
            state.timerInterval = null;
        }

        setVisible($("testTimer"), false);
    }

    function startTimer(seconds) {
        stopTimer();

        state.timerRemaining = seconds;

        setVisible($("testTimer"), true);
        updateTimerDisplay();

        state.timerInterval = setInterval(() => {
            state.timerRemaining--;

            updateTimerDisplay();

            if (state.timerRemaining <= 0) {
                stopTimer();
                submitCurrentTest(true);
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const display = $("testTimerValue");
        if (!display) return;

        const minutes = Math.floor(state.timerRemaining / 60);
        const seconds = state.timerRemaining % 60;

        display.textContent =
            `${String(minutes).padStart(2, "0")}:` +
            `${String(seconds).padStart(2, "0")}`;
    }

    /* =====================================================
       STATUS OFICIAL DO SERVIDOR
    ===================================================== */

    async function loadOfficialStatus() {
        try {
            const data = await apiRequest(
                CONFIG.endpoints.status,
                {}
            );

            state.status = data.status || {};

            updateCards();
            updateProgress();
        } catch (error) {
            console.warn("Status oficial indisponível:", error);

            // Em caso de falha, os níveis protegidos permanecem bloqueados.
            state.status = {};
            updateCards();
            updateProgress();
        }
    }

    function isPassed(level) {
        return state.status[level]?.passed === true;
    }

    function isCompleted(level) {
        return state.status[level]?.completed === true;
    }

    function isCondutaApproved() {
        return state.status.conduta?.reviewStatus === "approved";
    }

    function isCondutaPending() {
        return state.status.conduta?.reviewStatus === "pending";
    }

    /* =====================================================
       CARTÕES
    ===================================================== */

    function updateCards() {
        const n0 = isPassed("iniciante");
        const n1 = isPassed("intermediario");
        const n2Completed = isCompleted("conduta");
        const n2Approved = isCondutaApproved();
        const profileDone = isCompleted("perfil");

        const unlocks = {
            iniciante: true,
            intermediario: n0,
            conduta: n1,
            perfil: n2Approved,
            nexus: n0 && n1 && n2Approved && profileDone
        };

        const completed = {
            iniciante: n0,
            intermediario: n1,
            conduta: n2Completed,
            perfil: profileDone,
            nexus: false
        };

        all("[data-level]").forEach((card) => {
            const level = card.dataset.level;

            if (!(level in unlocks)) return;

            card.classList.toggle("locked", !unlocks[level]);
            card.classList.toggle("available", unlocks[level] && !completed[level]);
            card.classList.toggle("completed", completed[level]);

            const status = card.querySelector(".test-level-status");

            if (status) {
                if (level === "conduta" && n2Completed && !n2Approved) {
                    status.textContent = "EM REVISÃO";
                } else if (completed[level]) {
                    status.textContent = "CONCLUÍDO";
                } else if (unlocks[level]) {
                    status.textContent = "DISPONÍVEL";
                } else if (level === "nexus") {
                    status.textContent = "RESTRITO";
                } else {
                    status.textContent = "BLOQUEADO";
                }
            }

            const button = card.querySelector("[data-test]");

            if (button) {
                button.disabled = !unlocks[level];

                if (level === "conduta" && n2Completed && !n2Approved) {
                    button.textContent = "Aguardando revisão";
                    button.disabled = true;
                } else if (completed[level]) {
                    button.textContent = "Refazer avaliação";
                } else if (!unlocks[level]) {
                    button.textContent =
                        level === "intermediario"
                            ? "Complete o N0"
                            : level === "conduta"
                                ? "Complete o N1"
                                : "Aguarde aprovação N2";
                } else {
                    button.textContent = "Iniciar avaliação";
                }
            }
        });

        updateNexusCard();
    }

    function updateNexusCard() {
        const button = $("nexusCardButton");

        if (!button) return;

        const auth = window.CyberNexisAuth;

        const verified = Boolean(
            auth &&
            typeof auth.canAccessNexus === "function" &&
            auth.canAccessNexus() === true
        );

        button.setAttribute("aria-disabled", String(!verified));
        button.classList.toggle("disabled", !verified);
    }

    /* =====================================================
       PROGRESSO
    ===================================================== */

    function updateProgress() {
        const steps = [
            {
                key: "iniciante",
                complete: isPassed("iniciante"),
                unlocked: true,
                review: false
            },
            {
                key: "intermediario",
                complete: isPassed("intermediario"),
                unlocked: isPassed("iniciante"),
                review: false
            },
            {
                key: "conduta",
                complete: isCondutaApproved(),
                unlocked: isPassed("intermediario"),
                review: isCondutaPending()
            },
            {
                key: "perfil",
                complete: isCompleted("perfil"),
                unlocked: isCondutaApproved(),
                review: false
            }
        ];

        let completeCount = 0;

        steps.forEach((step) => {
            const element = document.querySelector(
                `[data-progress-step="${step.key}"]`
            );

            if (!element) return;

            element.classList.toggle("completed", step.complete);
            element.classList.toggle("review", step.review);
            element.classList.toggle(
                "available",
                step.unlocked && !step.complete && !step.review
            );
            element.classList.toggle(
                "locked",
                !step.unlocked && !step.complete && !step.review
            );

            const status = element.querySelector(".step-status");

            if (status) {
                status.textContent = step.complete
                    ? "CONCLUÍDO"
                    : step.review
                        ? "AGUARDANDO REVISÃO"
                        : step.unlocked
                            ? "DISPONÍVEL"
                            : "BLOQUEADO";
            }

            const indicator = element.querySelector(".step-indicator");

            if (indicator) {
                indicator.textContent = step.complete
                    ? "✓"
                    : step.review
                        ? "!"
                        : element.querySelector(".step-code")?.textContent || "";
            }

            if (step.complete) completeCount++;
        });

        const text = $("assessmentProgressText");
        const fill = $("assessmentProgressFill");

        if (text) {
            text.textContent = `${completeCount} de 4 etapas`;
        }

        if (fill) {
            fill.style.width = `${(completeCount / 4) * 100}%`;
        }
    }

    /* =====================================================
       INÍCIO DA AVALIAÇÃO
    ===================================================== */

    async function startSelectedTest(level) {
        if (state.isStarting || state.isSubmitting) return;

        const bank = {
            iniciante: beginnerQuestions,
            intermediario: intermediateQuestions,
            conduta: conductQuestions
        };

        if (level === "perfil") {
            if (!isCondutaApproved()) {
                showMessage("A etapa N2 ainda precisa de aprovação.");
                return;
            }

            startProfileTest();
            return;
        }

        if (!bank[level]) {
            showMessage("Etapa inválida.");
            return;
        }

        state.isStarting = true;

        all("[data-test]").forEach((button) => {
            button.disabled = true;
        });

        try {
            const data = await apiRequest(
                CONFIG.endpoints.start,
                { level }
            );

            if (!data.attemptId) {
                throw new Error("Tentativa inválida retornada pelo servidor.");
            }

            state.currentLevel = level;
            state.questions = bank[level];
            state.questionIndex = 0;
            state.answers = new Array(bank[level].length).fill(null);
            state.selectedAnswer = null;
            state.attemptId = data.attemptId;

            setVisible($("testSelection"), false);
            setVisible($("testPanel"), true);
            setVisible($("testResult"), false);
            setVisible($("profileTest"), false);
            setVisible($("profileResult"), false);

            const title = $("currentTestLevel");

            if (title) {
                title.textContent = CONFIG.levels[level];
            }

            renderQuestion();

            if (level === "intermediario") {
                startTimer(CONFIG.n1TimeSeconds);
            } else {
                stopTimer();
            }

            $("testPanel")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {
            showMessage(error.message);
        } finally {
            state.isStarting = false;
            updateCards();
        }
    }

    /* =====================================================
       RENDERIZAÇÃO DAS QUESTÕES
    ===================================================== */

    function renderQuestion() {
        const question = state.questions[state.questionIndex];

        if (!question) return;

        state.selectedAnswer = state.answers[state.questionIndex];

        const counter = $("questionCounter");
        const progress = $("testProgressBar");
        const questionText = $("questionText");
        const options = $("answerOptions");
        const feedback = $("answerFeedback");
        const next = $("nextQuestion");

        if (counter) {
            counter.textContent =
                `${String(state.questionIndex + 1).padStart(2, "0")} / ` +
                `${String(state.questions.length).padStart(2, "0")}`;
        }

        if (progress) {
            const percent =
                ((state.questionIndex + 1) / state.questions.length) * 100;

            progress.style.width = `${percent}%`;
        }

        if (questionText) {
            questionText.textContent = question.question;
        }

        if (options) {
            options.innerHTML = question.options
                .map((option, index) => `
                    <button
                        type="button"
                        class="answer-option ${state.selectedAnswer === index ? "selected" : ""}"
                        data-answer="${index}"
                        aria-pressed="${state.selectedAnswer === index}"
                    >
                        <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                        <span>${escapeHTML(option)}</span>
                    </button>
                `)
                .join("");

            all("#answerOptions .answer-option").forEach((button) => {
                button.addEventListener("click", () => {
                    chooseAnswer(Number(button.dataset.answer));
                });
            });
        }

        if (feedback) {
            feedback.textContent = state.selectedAnswer === null
                ? "Selecione uma alternativa."
                : "Resposta selecionada.";
            feedback.className = "";
        }

        if (next) {
            next.disabled = state.selectedAnswer === null;
            next.textContent =
                state.questionIndex === state.questions.length - 1
                    ? "Enviar avaliação"
                    : "Próxima questão →";
        }
    }

    function chooseAnswer(index) {
        if (!Number.isInteger(index) || index < 0 || index > 3) return;

        state.selectedAnswer = index;
        state.answers[state.questionIndex] = index;

        all("#answerOptions .answer-option").forEach((button) => {
            const selected = Number(button.dataset.answer) === index;

            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        });

        const feedback = $("answerFeedback");

        if (feedback) {
            feedback.textContent = "Resposta selecionada.";
            feedback.className = "";
        }

        const next = $("nextQuestion");

        if (next) next.disabled = false;
    }

    function nextQuestion() {
        if (state.selectedAnswer === null) return;

        if (state.questionIndex < state.questions.length - 1) {
            state.questionIndex++;
            renderQuestion();
            return;
        }

        submitCurrentTest(false);
    }

    /* =====================================================
       ENVIO OFICIAL
    ===================================================== */

    async function submitCurrentTest(timedOut = false) {
        if (state.isSubmitting) return;

        state.isSubmitting = true;
        stopTimer();

        const next = $("nextQuestion");

        if (next) {
            next.disabled = true;
            next.textContent = "Enviando...";
        }

        try {
            const result = await apiRequest(
                CONFIG.endpoints.submit,
                {
                    level: state.currentLevel,
                    attemptId: state.attemptId,
                    answers: state.answers,
                    timedOut
                }
            );

            state.status[state.currentLevel] =
                result.status || state.status[state.currentLevel];

            if (state.currentLevel === "iniciante" ||
                state.currentLevel === "intermediario") {
                cacheValue(
                    CONFIG.cacheKeys[state.currentLevel],
                    result.passed === true
                );
            }

            if (state.currentLevel === "conduta") {
                cacheValue(
                    CONFIG.cacheKeys.conduta,
                    result.completed === true
                );
            }

            showTestResult(result);

        } catch (error) {
            showMessage(error.message);

            if (next) {
                next.disabled = false;
                next.textContent = "Tentar enviar novamente";
            }
        } finally {
            state.isSubmitting = false;
        }
    }

    function showTestResult(result) {
        const level = state.currentLevel;

        setVisible($("testPanel"), false);
        setVisible($("testResult"), true);

        const icon = $("resultIcon");
        const title = $("resultTitle");
        const text = $("resultText");
        const score = $("scoreValue");
        const actions = $("resultActions");

        if (actions) actions.innerHTML = "";

        if (level === "conduta") {
            const pending = result.reviewStatus === "pending";

            if (icon) {
                icon.textContent = pending ? "!" : "✓";
                icon.className = `result-icon ${pending ? "warning" : "success"}`;
            }

            if (title) {
                title.textContent = pending
                    ? "Avaliação enviada para revisão"
                    : "Etapa N2 concluída";
            }

            if (text) {
                text.textContent = pending
                    ? "Sua avaliação foi registrada. A próxima etapa depende de uma revisão humana. Não há decisão automática sobre sua intenção ou caráter."
                    : "A etapa foi concluída.";
            }

            if (score) {
                score.textContent = "REVISÃO";
                score.parentElement.hidden = false;
            }

        } else {
            const passed = result.passed === true;

            if (icon) {
                icon.textContent = passed ? "✓" : "×";
                icon.className = `result-icon ${passed ? "success" : "failure"}`;
            }

            if (title) {
                title.textContent = passed
                    ? "Aprovação oficial"
                    : "Avaliação não aprovada";
            }

            if (text) {
                text.textContent = passed
                    ? "Você atingiu o requisito desta etapa. A próxima etapa será liberada após a atualização oficial."
                    : "Você ainda não atingiu a pontuação mínima. Revise os fundamentos e tente novamente após o intervalo permitido.";
            }

            if (score) {
                score.textContent = `${result.percentage ?? 0}%`;
                score.parentElement.hidden = false;
            }
        }

        if (actions) {
            const back = document.createElement("button");
            back.type = "button";
            back.className = "btn btn-outline";
            back.textContent = "Voltar à trilha";
            back.addEventListener("click", backToSelection);
            actions.appendChild(back);
        }

        loadOfficialStatus();

        $("testResult")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    /* =====================================================
       VOLTAR
    ===================================================== */

    function backToSelection() {
        stopTimer();

        setVisible($("testSelection"), true);
        setVisible($("testPanel"), false);
        setVisible($("testResult"), false);
        setVisible($("profileTest"), false);
        setVisible($("profileResult"), false);

        loadOfficialStatus();

        $("testSelection")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    /* =====================================================
       PERFIL
    ===================================================== */

    function startProfileTest() {
        state.profileAnswers = new Array(profileQuestions.length).fill(null);

        setVisible($("testSelection"), false);
        setVisible($("testPanel"), false);
        setVisible($("testResult"), false);
        setVisible($("profileResult"), false);
        setVisible($("profileTest"), true);

        renderProfileQuestions();

        $("profileTest")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function renderProfileQuestions() {
        const container = $("profileQuestions");

        if (!container) return;

        container.innerHTML = profileQuestions
            .map((question, questionIndex) => `
                <article class="profile-question">
                    <div class="profile-question-number">
                        QUESTÃO ${String(questionIndex + 1).padStart(2, "0")}
                    </div>

                    <h3>${escapeHTML(question.question)}</h3>

                    <div class="profile-options">
                        ${question.options
                            .map((option, optionIndex) => `
                                <label class="profile-option">
                                    <input
                                        type="radio"
                                        name="profile-${questionIndex}"
                                        value="${optionIndex}"
                                        data-question="${questionIndex}"
                                    >
                                    <span>${escapeHTML(option)}</span>
                                </label>
                            `)
                            .join("")}
                    </div>
                </article>
            `)
            .join("");

        all("#profileQuestions input").forEach((input) => {
            input.addEventListener("change", () => {
                state.profileAnswers[
                    Number(input.dataset.question)
                ] = Number(input.value);

                updateProfileButton();
            });
        });

        updateProfileButton();
    }

    function updateProfileButton() {
        const button = $("finishProfile");

        if (!button) return;

        button.disabled = !state.profileAnswers.every(
            (answer) => Number.isInteger(answer)
        );
    }

    async function finishProfileTest() {
        if (!state.profileAnswers.every((answer) => Number.isInteger(answer))) {
            showMessage("Responda todas as perguntas do perfil.");
            return;
        }

        const button = $("finishProfile");

        if (button) {
            button.disabled = true;
            button.textContent = "Enviando...";
        }

        try {
            const start = await apiRequest(
                CONFIG.endpoints.start,
                { level: "perfil" }
            );

            const result = await apiRequest(
                CONFIG.endpoints.submit,
                {
                    level: "perfil",
                    attemptId: start.attemptId,
                    answers: state.profileAnswers
                }
            );

            cacheValue(CONFIG.cacheKeys.perfil, true);

            showProfileResult(result);

        } catch (error) {
            showMessage(error.message);
        } finally {
            if (button) {
                button.textContent = "Finalizar perfil";
            }

            updateProfileButton();
        }
    }

    function showProfileResult(result) {
        const type = result.profile;

        const description = profileDescriptions[type];

        if (!description) {
            showMessage("O servidor retornou um perfil inválido.");
            return;
        }

        setVisible($("profileTest"), false);
        setVisible($("profileResult"), true);

        if ($("profileTitle")) {
            $("profileTitle").textContent = description.title;
        }

        if ($("profileDescription")) {
            $("profileDescription").textContent = description.description;
        }

        setVisible($("secretAccess"), false);

        loadOfficialStatus();

        $("profileResult")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    /* =====================================================
       EVENTOS
    ===================================================== */

    function initEvents() {
        all("[data-test]").forEach((button) => {
            button.addEventListener("click", (event) => {
                event.preventDefault();

                if (button.disabled) return;

                startSelectedTest(button.dataset.test);
            });
        });

        $("backToTests")?.addEventListener("click", backToSelection);

        $("nextQuestion")?.addEventListener("click", nextQuestion);

        $("finishProfile")?.addEventListener(
            "click",
            finishProfileTest
        );

        $("nexusCardButton")?.addEventListener("click", (event) => {
            const auth = window.CyberNexisAuth;

            const canAccess = Boolean(
                auth &&
                typeof auth.canAccessNexus === "function" &&
                auth.canAccessNexus() === true
            );

            if (!canAccess) {
                event.preventDefault();

                showMessage(
                    "O acesso ao NEXUS ainda não foi confirmado oficialmente."
                );
            }
        });
    }

    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    function init() {
        initEvents();
        updateCards();
        updateProgress();
        loadOfficialStatus();

        if ($("currentYear")) {
            $("currentYear").textContent =
                String(new Date().getFullYear());
        }
    }

    window.CyberNexisTests = {
        config: CONFIG,
        updateCards,
        updateProgress,
        loadOfficialStatus,
        startSelectedTest,
        startProfileTest,

        getQuestions: () => ({
            iniciante: beginnerQuestions.map((q) => ({
                question: q.question,
                options: [...q.options]
            })),
            intermediario: intermediateQuestions.map((q) => ({
                question: q.question,
                options: [...q.options]
            })),
            conduta: conductQuestions.map((q) => ({
                question: q.question,
                options: [...q.options]
            })),
            perfil: profileQuestions.map((q) => ({
                question: q.question,
                options: [...q.options]
            }))
        })
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
