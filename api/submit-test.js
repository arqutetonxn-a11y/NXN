
/* =========================================================
   CYBER NEXIS — VALIDAÇÃO OFICIAL DAS AVALIAÇÕES
   Arquivo: api/submit-test.js
   Endpoint: /api/submit-test

   Responsabilidades:
   - Validar autenticação Firebase
   - Validar tentativa oficial
   - Corrigir N0 e N1 exclusivamente no servidor
   - Registrar N2 para revisão humana
   - Classificar perfil no servidor
   - Controlar progressão
   - Registrar histórico oficial no Firestore
   - Consumir tentativas após envio
========================================================= */

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import {
    getFirestore,
    Timestamp,
    FieldValue
} from "firebase-admin/firestore";

// =========================================================
// CONFIGURAÇÕES
// =========================================================

const CONFIG = {
    passingScore: 70,
    cooldownMinutes: 10,

    questionCounts: {
        iniciante: 8,
        intermediario: 10,
        conduta: 10,
        perfil: 5
    },

    levels: [
        "iniciante",
        "intermediario",
        "conduta",
        "perfil"
    ]
};

// =========================================================
// GABARITOS OFICIAIS
// ATENÇÃO: NUNCA ENVIAR ESTES DADOS AO NAVEGADOR.
// =========================================================

const answerKeys = {
    iniciante: [
        1, 2, 3, 1,
        2, 3, 1, 2
    ],

    intermediario: [
        1, 2, 3, 1, 2,
        1, 0, 3, 1, 2
    ],

    // Rubrica interna para apoio à revisão.
    // Não determina aprovação automática.
    conduta: [
        2, 1, 3, 0, 2,
        1, 3, 0, 2, 1
    ]
};

// =========================================================
// PERFIS TÉCNICOS
// =========================================================

const profileTypes = [
    "analista",
    "executor",
    "colaborador",
    "especialista"
];

// =========================================================
// FIREBASE ADMIN
// =========================================================

let auth = null;
let db = null;
let firebaseInitError = null;

try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

    const privateKey = process.env.FIREBASE_PRIVATE_KEY
        ?.replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        throw new Error(
            "Variáveis de ambiente do Firebase Admin ausentes."
        );
    }

    const app = getApps().length
        ? getApps()[0]
        : initializeApp({
            credential: cert({
                projectId,
                clientEmail,
                privateKey
            })
        });

    auth = getAuth(app);
    db = getFirestore(app);

} catch (error) {
    firebaseInitError = error;

    console.error(
        "[submit-test] Falha ao inicializar Firebase Admin:",
        error.message
    );
}

// =========================================================
// RESPOSTAS HTTP
// =========================================================

function send(res, status, body) {
    return res.status(status).json(body);
}

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// =========================================================
// AUTENTICAÇÃO
// =========================================================

async function authenticate(req) {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
        throw createError(
            401,
            "Autenticação necessária."
        );
    }

    const token = authorization.slice(7).trim();

    if (!token) {
        throw createError(
            401,
            "Token inválido."
        );
    }

    try {
        return await auth.verifyIdToken(token, true);

    } catch {
        throw createError(
            401,
            "Sessão inválida ou expirada."
        );
    }
}

// =========================================================
// VALIDAÇÕES
// =========================================================

function isValidLevel(level) {
    return CONFIG.levels.includes(level);
}

function isValidAttemptId(value) {
    return (
        typeof value === "string" &&
        /^[a-f0-9]{20}$/i.test(value)
    );
}

function validAnswers(level, answers, allowNull = false) {
    const expectedCount = CONFIG.questionCounts[level];

    if (!Array.isArray(answers)) {
        return false;
    }

    if (answers.length !== expectedCount) {
        return false;
    }

    return answers.every((answer) => {
        if (allowNull && answer === null) {
            return true;
        }

        return (
            Number.isInteger(answer) &&
            answer >= 0 &&
            answer <= 3
        );
    });
}

// =========================================================
// CAMINHOS FIRESTORE
// =========================================================

function getResultRef(uid, level) {
    return db
        .collection("users")
        .doc(uid)
        .collection("testResults")
        .doc(level);
}

function getAttemptRef(uid, attemptId) {
    return db
        .collection("users")
        .doc(uid)
        .collection("testAttempts")
        .doc(attemptId);
}

function getActiveAttemptRef(uid, level) {
    return db
        .collection("users")
        .doc(uid)
        .collection("activeTestAttempts")
        .doc(level);
}

// =========================================================
// PROGRESSÃO OFICIAL
// =========================================================

function checkProgress(level, results) {
    const iniciante = results.iniciante || {};
    const intermediario = results.intermediario || {};
    const conduta = results.conduta || {};

    if (level === "iniciante") {
        return true;
    }

    if (level === "intermediario") {
        return iniciante.passed === true;
    }

    if (level === "conduta") {
        return intermediario.passed === true;
    }

    if (level === "perfil") {
        return (
            intermediario.passed === true &&
            conduta.completed === true &&
            conduta.reviewStatus === "approved" &&
            conduta.passed === true
        );
    }

    return false;
}

// =========================================================
// CORREÇÃO N0 / N1
// =========================================================

function calculateScore(level, answers) {
    const key = answerKeys[level];

    let correct = 0;

    for (let i = 0; i < key.length; i++) {
        if (answers[i] === key[i]) {
            correct++;
        }
    }

    const total = key.length;

    const percentage = Math.round(
        (correct / total) * 100
    );

    return {
        correct,
        total,
        percentage,
        passed: percentage >= CONFIG.passingScore
    };
}

// =========================================================
// CLASSIFICAÇÃO DO PERFIL
// =========================================================

function calculateProfile(answers) {
    const counts = [0, 0, 0, 0];

    for (const answer of answers) {
        counts[answer]++;
    }

    const highestCount = Math.max(...counts);

    // Em caso de empate, a ordem oficial do array
    // determina o perfil selecionado.
    const profileIndex = counts.indexOf(highestCount);

    return {
        profile: profileTypes[profileIndex],
        counts
    };
}

// =========================================================
// HANDLER PRINCIPAL
// =========================================================

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return send(res, 405, {
            success: false,
            message: "Método não permitido."
        });
    }

    if (!auth || !db) {
        console.error(
            "[submit-test] Firebase indisponível:",
            firebaseInitError?.message
        );

        return send(res, 500, {
            success: false,
            message: "Serviço temporariamente indisponível."
        });
    }

    try {
        // -------------------------------------------------
        // 1. AUTENTICAÇÃO
        // -------------------------------------------------

        const decodedToken = await authenticate(req);
        const uid = decodedToken.uid;

        // -------------------------------------------------
        // 2. DADOS RECEBIDOS
        // -------------------------------------------------

        const {
            level,
            answers,
            attemptId
        } = req.body || {};

        if (!isValidLevel(level)) {
            throw createError(
                400,
                "Nível de avaliação inválido."
            );
        }

        if (!isValidAttemptId(attemptId)) {
            throw createError(
                400,
                "Identificador da tentativa inválido."
            );
        }

        // -------------------------------------------------
        // 3. REFERÊNCIAS
        // -------------------------------------------------

        const attemptRef = getAttemptRef(uid, attemptId);
        const activeRef = getActiveAttemptRef(uid, level);
        const currentResultRef = getResultRef(uid, level);

        const resultRefs = {
            iniciante: getResultRef(uid, "iniciante"),
            intermediario: getResultRef(uid, "intermediario"),
            conduta: getResultRef(uid, "conduta"),
            perfil: getResultRef(uid, "perfil")
        };

        const now = Timestamp.now();

        // -------------------------------------------------
        // 4. TRANSAÇÃO OFICIAL
        // -------------------------------------------------

        const result = await db.runTransaction(async (transaction) => {
            // Todas as leituras antes das escritas.

            const [
                attemptSnap,
                activeSnap,
                currentResultSnap,
                inicianteSnap,
                intermediarioSnap,
                condutaSnap
            ] = await Promise.all([
                transaction.get(attemptRef),
                transaction.get(activeRef),
                transaction.get(currentResultRef),
                transaction.get(resultRefs.iniciante),
                transaction.get(resultRefs.intermediario),
                transaction.get(resultRefs.conduta)
            ]);

            // -------------------------------------------------
            // 5. VALIDAR TENTATIVA
            // -------------------------------------------------

            if (!attemptSnap.exists) {
                throw createError(
                    404,
                    "Tentativa não encontrada."
                );
            }

            const attempt = attemptSnap.data();

            if (
                attempt.uid !== uid ||
                attempt.attemptId !== attemptId ||
                attempt.level !== level
            ) {
                throw createError(
                    403,
                    "Tentativa não pertence a esta sessão."
                );
            }

            if (attempt.status !== "pending") {
                throw createError(
                    409,
                    "Esta tentativa já foi utilizada ou expirou."
                );
            }

            if (
                !activeSnap.exists ||
                activeSnap.data().attemptId !== attemptId
            ) {
                throw createError(
                    409,
                    "Esta não é mais a tentativa ativa."
                );
            }

            if (
                !attempt.expiresAt ||
                attempt.expiresAt.toMillis() <= now.toMillis()
            ) {
                transaction.update(attemptRef, {
                    status: "expired",
                    expiredAt: now,
                    updatedAt: now
                });

                transaction.delete(activeRef);

                throw createError(
                    410,
                    "O prazo da tentativa terminou. Inicie uma nova avaliação."
                );
            }

            // -------------------------------------------------
            // 6. VALIDAR CRONÔMETRO DO N1
            // -------------------------------------------------

            let examExpiredByServer = false;

            if (level === "intermediario") {
                if (
                    !attempt.examExpiresAt ||
                    typeof attempt.examExpiresAt.toMillis !== "function"
                ) {
                    throw createError(
                        500,
                        "A tentativa não possui um prazo de prova válido."
                    );
                }

                examExpiredByServer =
                    attempt.examExpiresAt.toMillis() <= now.toMillis();
            }

            // O navegador não pode declarar que o tempo acabou.
            // O servidor verifica a hora oficial da tentativa.

            const allowNullAnswers =
                level === "intermediario" &&
                examExpiredByServer;

            if (!validAnswers(level, answers, allowNullAnswers)) {
                throw createError(
                    400,
                    allowNullAnswers
                        ? "Respostas inválidas."
                        : "Responda todas as questões antes de enviar."
                );
            }

            // -------------------------------------------------
            // 7. VERIFICAR PRÉ-REQUISITOS
            // -------------------------------------------------

            const results = {
                iniciante: inicianteSnap.exists
                    ? inicianteSnap.data()
                    : {},

                intermediario: intermediarioSnap.exists
                    ? intermediarioSnap.data()
                    : {},

                conduta: condutaSnap.exists
                    ? condutaSnap.data()
                    : {}
            };

            if (!checkProgress(level, results)) {
                throw createError(
                    403,
                    "Os requisitos desta etapa ainda não foram cumpridos."
                );
            }

            // -------------------------------------------------
            // 8. INTERVALO ENTRE TENTATIVAS
            // -------------------------------------------------

            const currentResult = currentResultSnap.exists
                ? currentResultSnap.data()
                : {};

            const lastAttemptAt = currentResult.lastAttemptAt;

            const cooldownMilliseconds =
                CONFIG.cooldownMinutes * 60 * 1000;

            if (
                lastAttemptAt &&
                typeof lastAttemptAt.toMillis === "function"
            ) {
                const elapsed =
                    now.toMillis() - lastAttemptAt.toMillis();

                if (elapsed < cooldownMilliseconds) {
                    throw createError(
                        429,
                        "Aguarde o intervalo obrigatório antes de realizar outra tentativa."
                    );
                }
            }

            // -------------------------------------------------
            // 9. RESULTADO BASE
            // -------------------------------------------------

            const attemptNumber =
                Number(currentResult.attemptCount || 0) + 1;

            const baseData = {
                uid,
                level,

                completed: true,

                attemptCount: attemptNumber,

                lastAttemptAt: now,
                updatedAt: now,

                lastAttemptId: attemptId
            };

            let responseData = {};

            // -------------------------------------------------
            // 10. N0 / N1 — CORREÇÃO AUTOMÁTICA
            // -------------------------------------------------

            if (
                level === "iniciante" ||
                level === "intermediario"
            ) {
                const score = calculateScore(
                    level,
                    answers
                );

                const passed =
                    currentResult.passed === true ||
                    score.passed;

                transaction.set(currentResultRef, {
                    ...baseData,

                    passed,

                    percentage: score.percentage,
                    correctAnswers: score.correct,
                    totalQuestions: score.total,

                    bestPercentage: Math.max(
                        Number(currentResult.bestPercentage || 0),
                        score.percentage
                    ),

                    lastAttemptPassed: score.passed,

                    history: FieldValue.arrayUnion({
                        attemptId,
                        attemptNumber,
                        percentage: score.percentage,
                        correctAnswers: score.correct,
                        totalQuestions: score.total,
                        passed: score.passed,
                        submittedAt: now
                    })
                }, { merge: true });

                responseData = {
                    attemptPassed: score.passed,
                    passed,
                    percentage: score.percentage,
                    correctAnswers: score.correct,
                    totalQuestions: score.total,
                    passingScore: CONFIG.passingScore
                };
            }

            // -------------------------------------------------
            // 11. N2 — REVISÃO HUMANA
            // -------------------------------------------------

            else if (level === "conduta") {
                transaction.set(currentResultRef, {
                    ...baseData,

                    passed: false,

                    reviewStatus: "pending",
                    reviewRequestedAt: now,

                    // As respostas são privadas.
                    // Não disponibilizar ao participante
                    // através de consultas diretas ao Firestore.
                    responses: answers,

                    reviewVersion: 1
                }, { merge: true });

                responseData = {
                    completed: true,
                    reviewStatus: "pending",
                    message:
                        "Avaliação recebida. Aguarde a revisão da equipe responsável."
                };
            }

            // -------------------------------------------------
            // 12. PERFIL TÉCNICO
            // -------------------------------------------------

            else if (level === "perfil") {
                const profileResult = calculateProfile(
                    answers
                );

                transaction.set(currentResultRef, {
                    ...baseData,

                    passed: true,

                    profile: profileResult.profile,
                    profileCounts: profileResult.counts,

                    profileCompletedAt: now
                }, { merge: true });

                responseData = {
                    completed: true,
                    passed: true,
                    profile: profileResult.profile
                };
            }

            // -------------------------------------------------
            // 13. CONSUMIR TENTATIVA
            // -------------------------------------------------

            transaction.update(attemptRef, {
                status: "submitted",
                submittedAt: now,
                updatedAt: now
            });

            transaction.delete(activeRef);

            return responseData;
        });

        // -------------------------------------------------
        // 14. RESPOSTA FINAL
        // -------------------------------------------------

        return send(res, 200, {
            success: true,
            level,
            ...result
        });

    } catch (error) {
        const status = error.status || 500;

        if (status >= 500) {
            console.error(
                "[submit-test] Erro:",
                error
            );
        }

        return send(res, status, {
            success: false,
            message: status >= 500
                ? "Não foi possível registrar a avaliação."
                : error.message
        });
    }
}
