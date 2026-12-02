
/* =========================================================
   CYBER NEXIS — VALIDAÇÃO OFICIAL DAS AVALIAÇÕES
   Arquivo: api/submit-test.js

   - N0/N1: correção oficial no servidor
   - N2: registro para revisão humana
   - Perfil: classificação de interesses no servidor
   - Histórico oficial no Firestore
   - Tentativas de uso único
========================================================= */

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import {
    getFirestore,
    FieldValue
} from "firebase-admin/firestore";


const CONFIG = {
    passingScore: 70,

    levels: [
        "iniciante",
        "intermediario",
        "conduta",
        "perfil"
    ]
};


/* =====================================================
   GABARITOS OFICIAIS
   Nunca mover para js/tests.js
===================================================== */

const answerKeys = {
    iniciante: [
        1, 2, 3, 1, 2, 3, 0, 2
    ],

    intermediario: [
        1, 2, 3, 1, 2, 0, 0, 3, 1, 2
    ]
};


/* =====================================================
   PERFIL — MAPEAMENTO SERVIDOR
===================================================== */

const profileTypes = [
    "analista",
    "executor",
    "colaborador",
    "especialista"
];


/* =====================================================
   FIREBASE ADMIN
===================================================== */

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : null;

if (!projectId || !clientEmail || !privateKey) {
    console.error("Firebase Admin não está configurado.");
}

const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert({
            projectId,
            clientEmail,
            privateKey
        })
    });

const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);


/* =====================================================
   HELPERS
===================================================== */

function sendError(res, status, message, extra = {}) {
    return res.status(status).json({
        success: false,
        message,
        ...extra
    });
}

function validLevel(level) {
    return CONFIG.levels.includes(level);
}

function validAttemptId(id) {
    return (
        typeof id === "string" &&
        /^[a-f0-9]{20}$/i.test(id)
    );
}

function validAnswers(answers, length, allowNull = false) {
    if (!Array.isArray(answers) || answers.length !== length) {
        return false;
    }

    return answers.every((answer) => {
        if (allowNull && answer === null) return true;

        return (
            Number.isInteger(answer) &&
            answer >= 0 &&
            answer <= 3
        );
    });
}

function scoreAnswers(answers, key) {
    let score = 0;

    key.forEach((correct, index) => {
        if (answers[index] === correct) score++;
    });

    const percentage = Math.round(
        (score / key.length) * 100
    );

    return {
        score,
        total: key.length,
        percentage,
        passed: percentage >= CONFIG.passingScore
    };
}

function createError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function getPrerequisite(level) {
    if (level === "intermediario") return "iniciante";
    if (level === "conduta") return "intermediario";
    if (level === "perfil") return "conduta";

    return null;
}

function gatePassed(level, prerequisiteData) {
    if (level === "intermediario") {
        return prerequisiteData?.passed === true;
    }

    if (level === "conduta") {
        return prerequisiteData?.passed === true;
    }

    if (level === "perfil") {
        return (
            prerequisiteData?.completed === true &&
            prerequisiteData?.reviewStatus === "approved" &&
            prerequisiteData?.passed === true
        );
    }

    return true;
}

function calculateProfile(answers) {
    const counts = {
        analista: 0,
        executor: 0,
        colaborador: 0,
        especialista: 0
    };

    answers.forEach((answer) => {
        const type = profileTypes[answer];

        if (type) counts[type]++;
    });

    // Ordem fixa para desempate.
    const priority = [
        "analista",
        "executor",
        "colaborador",
        "especialista"
    ];

    let selected = priority[0];

    priority.forEach((type) => {
        if (counts[type] > counts[selected]) {
            selected = type;
        }
    });

    return {
        profile: selected,
        counts
    };
}


/* =====================================================
   HANDLER
===================================================== */

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return sendError(
            res,
            405,
            "Método não permitido."
        );
    }

    try {
        // ---------------------------------------------
        // 1. AUTENTICAÇÃO
        // ---------------------------------------------

        const authorization =
            req.headers.authorization || "";

        if (!authorization.startsWith("Bearer ")) {
            return sendError(
                res,
                401,
                "Autenticação necessária."
            );
        }

        let decodedToken;

        try {
            decodedToken = await auth.verifyIdToken(
                authorization.slice(7),
                true
            );
        } catch (error) {
            return sendError(
                res,
                401,
                "Sessão inválida ou expirada."
            );
        }

        const uid = decodedToken.uid;

        // ---------------------------------------------
        // 2. VALIDAR REQUISIÇÃO
        // ---------------------------------------------

        const {
            level,
            answers,
            attemptId,
            timedOut = false
        } = req.body || {};

        if (!validLevel(level)) {
            return sendError(
                res,
                400,
                "Etapa inválida."
            );
        }

        if (!validAttemptId(attemptId)) {
            return sendError(
                res,
                400,
                "Identificador de tentativa inválido."
            );
        }

        if (typeof timedOut !== "boolean") {
            return sendError(
                res,
                400,
                "Estado do cronômetro inválido."
            );
        }

        let expectedLength;

        if (level === "iniciante") {
            expectedLength = answerKeys.iniciante.length;
        } else if (level === "intermediario") {
            expectedLength = answerKeys.intermediario.length;
        } else if (level === "conduta") {
            expectedLength = 10;
        } else {
            expectedLength = 5;
        }

        const allowNull =
            (level === "iniciante" || level === "intermediario") &&
            timedOut;

        if (!validAnswers(answers, expectedLength, allowNull)) {
            return sendError(
                res,
                400,
                "Respostas inválidas ou incompletas."
            );
        }

        if (
            (level === "conduta" || level === "perfil") &&
            answers.some((answer) => answer === null)
        ) {
            return sendError(
                res,
                400,
                "Responda todas as questões desta etapa."
            );
        }

        if (
            (level === "iniciante" || level === "intermediario") &&
            !timedOut &&
            answers.some((answer) => answer === null)
        ) {
            return sendError(
                res,
                400,
                "Responda todas as questões antes de enviar."
            );
        }

        // ---------------------------------------------
        // 3. REFERÊNCIAS
        // ---------------------------------------------

        const userRef = db.collection("users").doc(uid);
        const resultsCollection = userRef.collection("testResults");

        const currentResultRef = resultsCollection.doc(level);

        const attemptRef = userRef
            .collection("testAttempts")
            .doc(attemptId);

        const activeRef = userRef
            .collection("activeTestAttempts")
            .doc(level);

        const historyRef = currentResultRef
            .collection("attempts")
            .doc();

        const prerequisite = getPrerequisite(level);

        const prerequisiteRef = prerequisite
            ? resultsCollection.doc(prerequisite)
            : null;

        // ---------------------------------------------
        // 4. RESULTADO INICIAL
        // ---------------------------------------------

        let calculated = null;

        if (level === "iniciante" || level === "intermediario") {
            calculated = scoreAnswers(
                answers,
                answerKeys[level]
            );
        }

        const profileResult = level === "perfil"
            ? calculateProfile(answers)
            : null;

        // ---------------------------------------------
        // 5. TRANSAÇÃO
        // ---------------------------------------------

        let finalResult;

        await db.runTransaction(async (transaction) => {
            // Leituras
            const activeSnap = await transaction.get(activeRef);
            const attemptSnap = await transaction.get(attemptRef);
            const resultSnap = await transaction.get(currentResultRef);

            let prerequisiteSnap = null;

            if (prerequisiteRef) {
                prerequisiteSnap = await transaction.get(
                    prerequisiteRef
                );
            }

            const activeData = activeSnap.exists
                ? activeSnap.data()
                : null;

            const attemptData = attemptSnap.exists
                ? attemptSnap.data()
                : null;

            const currentData = resultSnap.exists
                ? resultSnap.data()
                : null;

            // -----------------------------------------
            // Validar tentativa
            // -----------------------------------------

            if (!attemptSnap.exists) {
                throw createError(
                    "attempt-not-found",
                    "Tentativa não encontrada."
                );
            }

            if (
                !activeSnap.exists ||
                activeData?.attemptId !== attemptId ||
                activeData?.uid !== uid ||
                activeData?.level !== level
            ) {
                throw createError(
                    "attempt-not-active",
                    "Esta tentativa não está ativa."
                );
            }

            if (
                attemptData.uid !== uid ||
                attemptData.level !== level
            ) {
                throw createError(
                    "attempt-owner-invalid",
                    "Tentativa inválida."
                );
            }

            if (attemptData.status !== "pending") {
                throw createError(
                    "attempt-already-used",
                    "Esta tentativa já foi utilizada."
                );
            }

            if (
                !attemptData.expiresAt?.toMillis ||
                attemptData.expiresAt.toMillis() <= Date.now()
            ) {
                throw createError(
                    "attempt-expired",
                    "A tentativa expirou."
                );
            }

            // -----------------------------------------
            // Progressão oficial
            // -----------------------------------------

            const prerequisiteData = prerequisiteSnap?.exists
                ? prerequisiteSnap.data()
                : null;

            if (
                level !== "iniciante" &&
                !gatePassed(level, prerequisiteData)
            ) {
                throw createError(
                    "progression-required",
                    "Os requisitos da etapa anterior não foram cumpridos."
                );
            }

            // -----------------------------------------
            // Cooldown
            // -----------------------------------------

            if (currentData?.lastAttemptAt?.toMillis) {
                const cooldownEnd =
                    currentData.lastAttemptAt.toMillis() +
                    10 * 60 * 1000;

                if (cooldownEnd > Date.now()) {
                    throw createError(
                        "cooldown-active",
                        "Aguarde antes de tentar novamente."
                    );
                }
            }

            // -----------------------------------------
            // Número da tentativa
            // -----------------------------------------

            const attemptNumber =
                (Number(currentData?.attemptCount) || 0) + 1;

            // -----------------------------------------
            // N0 / N1 — CORREÇÃO OFICIAL
            // -----------------------------------------

            if (
                level === "iniciante" ||
                level === "intermediario"
            ) {
                const previousPassed =
                    currentData?.passed === true;

                const officiallyPassed =
                    previousPassed || calculated.passed;

                const bestScore = Math.max(
                    Number(currentData?.bestScore) || 0,
                    calculated.score
                );

                const bestPercentage = Math.max(
                    Number(currentData?.bestPercentage) || 0,
                    calculated.percentage
                );

                transaction.set(historyRef, {
                    uid,
                    level,
                    attemptNumber,

                    score: calculated.score,
                    total: calculated.total,
                    percentage: calculated.percentage,
                    passed: calculated.passed,

                    official: true,
                    createdAt: FieldValue.serverTimestamp()
                });

                transaction.set(
                    currentResultRef,
                    {
                        uid,
                        level,

                        passed: officiallyPassed,

                        lastScore: calculated.score,
                        lastTotal: calculated.total,
                        lastPercentage: calculated.percentage,
                        lastPassed: calculated.passed,

                        bestScore,
                        bestPercentage,

                        attemptCount: attemptNumber,

                        lastAttemptAt:
                            FieldValue.serverTimestamp(),

                        updatedAt:
                            FieldValue.serverTimestamp(),

                        official: true
                    },
                    { merge: true }
                );

                finalResult = {
                    level,
                    score: calculated.score,
                    total: calculated.total,
                    percentage: calculated.percentage,
                    attemptPassed: calculated.passed,
                    passed: officiallyPassed,
                    attemptNumber
                };
            }

            // -----------------------------------------
            // N2 — REGISTRO PARA REVISÃO HUMANA
            // -----------------------------------------

            if (level === "conduta") {
                transaction.set(historyRef, {
                    uid,
                    level,
                    attemptNumber,

                    completed: true,
                    reviewStatus: "pending",

                    // Respostas da avaliação situacional.
                    // Restrinja leitura no Firestore.
                    responses: answers,

                    official: true,
                    createdAt: FieldValue.serverTimestamp()
                });

                transaction.set(
                    currentResultRef,
                    {
                        uid,
                        level,

                        completed: true,
                        passed: false,
                        reviewStatus: "pending",

                        attemptCount: attemptNumber,

                        lastAttemptAt:
                            FieldValue.serverTimestamp(),

                        updatedAt:
                            FieldValue.serverTimestamp(),

                        official: true
                    },
                    { merge: true }
                );

                finalResult = {
                    level,
                    completed: true,
                    passed: false,
                    reviewStatus: "pending",
                    attemptNumber
                };
            }

            // -----------------------------------------
            // PERFIL — CLASSIFICAÇÃO NO SERVIDOR
            // -----------------------------------------

            if (level === "perfil") {
                transaction.set(historyRef, {
                    uid,
                    level,
                    attemptNumber,

                    completed: true,
                    profile: profileResult.profile,
                    counts: profileResult.counts,

                    official: true,
                    createdAt: FieldValue.serverTimestamp()
                });

                transaction.set(
                    currentResultRef,
                    {
                        uid,
                        level,

                        completed: true,
                        passed: true,

                        profile: profileResult.profile,
                        counts: profileResult.counts,

                        attemptCount: attemptNumber,

                        lastAttemptAt:
                            FieldValue.serverTimestamp(),

                        updatedAt:
                            FieldValue.serverTimestamp(),

                        official: true
                    },
                    { merge: true }
                );

                finalResult = {
                    level,
                    completed: true,
                    passed: true,
                    profile: profileResult.profile,
                    counts: profileResult.counts,
                    attemptNumber
                };
            }

            // -----------------------------------------
            // CONSUMIR A TENTATIVA
            // -----------------------------------------

            transaction.update(attemptRef, {
                status: "submitted",
                submittedAt: FieldValue.serverTimestamp(),
                resultAttemptId: historyRef.id
            });

            transaction.delete(activeRef);
        });

        // ---------------------------------------------
        // 6. RESPOSTA
        // ---------------------------------------------

        return res.status(200).json({
            success: true,
            ...finalResult
        });

    } catch (error) {
        const knownErrors = {
            "attempt-not-found": 404,
            "attempt-not-active": 409,
            "attempt-already-used": 409,
            "attempt-owner-invalid": 403,
            "attempt-expired": 410,
            "progression-required": 403,
            "cooldown-active": 429
        };

        const status = knownErrors[error?.code];

        if (status) {
            return sendError(
                res,
                status,
                error.message
            );
        }

        console.error("Erro em /api/submit-test:", error);

        return sendError(
            res,
            500,
            "Não foi possível validar a avaliação."
        );
    }
}
