
/* =========================================================
   CYBER NEXIS — INÍCIO SEGURO DAS AVALIAÇÕES
   Arquivo: api/start-test.js
   Endpoint: /api/start-test

   Responsabilidades:
   - Validar autenticação Firebase
   - Verificar progressão oficial
   - Controlar intervalo entre tentativas
   - Criar ou reutilizar tentativa pendente
   - Aplicar limite de tempo do N1 no servidor
   - Nunca confiar em localStorage ou dados do navegador
========================================================= */

import { randomBytes } from "crypto";

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import {
    getFirestore,
    Timestamp
} from "firebase-admin/firestore";

// =========================================================
// CONFIGURAÇÕES
// =========================================================

const CONFIG = {
    cooldownMinutes: 10,
    validityMinutes: 30,

    // O N1 possui cronômetro oficial de 20 minutos.
    examDurations: {
        iniciante: null,
        intermediario: 20 * 60,
        conduta: null,
        perfil: null
    },

    levels: [
        "iniciante",
        "intermediario",
        "conduta",
        "perfil"
    ]
};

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
        "[start-test] Falha ao inicializar Firebase Admin:",
        error.message
    );
}

// =========================================================
// RESPOSTAS HTTP
// =========================================================

function send(res, status, body) {
    return res.status(status).json(body);
}

function methodNotAllowed(res) {
    res.setHeader("Allow", "POST");

    return send(res, 405, {
        success: false,
        message: "Método não permitido."
    });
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
            "Token de autenticação inválido."
        );
    }

    try {
        return await auth.verifyIdToken(token, true);

    } catch {
        throw createError(
            401,
            "Sessão inválida ou expirada. Entre novamente."
        );
    }
}

// =========================================================
// IDENTIFICADOR DA TENTATIVA
// =========================================================

function createAttemptId() {
    return randomBytes(10).toString("hex");
}

function isValidAttemptId(value) {
    return (
        typeof value === "string" &&
        /^[a-f0-9]{20}$/i.test(value)
    );
}

// =========================================================
// VALIDAÇÃO DO NÍVEL
// =========================================================

function isValidLevel(level) {
    return CONFIG.levels.includes(level);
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
// DURAÇÃO E EXPIRAÇÃO
// =========================================================

function getExamExpiration(level, now) {
    const durationSeconds = CONFIG.examDurations[level];

    if (!durationSeconds) {
        return null;
    }

    return Timestamp.fromMillis(
        now.toMillis() + durationSeconds * 1000
    );
}

function toIso(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") {
        return null;
    }

    return timestamp.toDate().toISOString();
}

// =========================================================
// HANDLER PRINCIPAL
// =========================================================

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        return methodNotAllowed(res);
    }

    if (!auth || !db) {
        console.error(
            "[start-test] Firebase indisponível:",
            firebaseInitError?.message
        );

        return send(res, 500, {
            success: false,
            message: "Serviço temporariamente indisponível."
        });
    }

    try {
        // -------------------------------------------------
        // 1. AUTENTICAR PARTICIPANTE
        // -------------------------------------------------

        const decodedToken = await authenticate(req);
        const uid = decodedToken.uid;

        // -------------------------------------------------
        // 2. VALIDAR NÍVEL SOLICITADO
        // -------------------------------------------------

        const level = req.body?.level;

        if (!isValidLevel(level)) {
            throw createError(
                400,
                "Nível de avaliação inválido."
            );
        }

        // -------------------------------------------------
        // 3. PREPARAR REFERÊNCIAS
        // -------------------------------------------------

        const resultRefs = {
            iniciante: getResultRef(uid, "iniciante"),
            intermediario: getResultRef(uid, "intermediario"),
            conduta: getResultRef(uid, "conduta"),
            perfil: getResultRef(uid, "perfil")
        };

        const activeRef = getActiveAttemptRef(uid, level);

        const now = Timestamp.now();

        const cooldownMilliseconds =
            CONFIG.cooldownMinutes * 60 * 1000;

        const validityMilliseconds =
            CONFIG.validityMinutes * 60 * 1000;

        // -------------------------------------------------
        // 4. TRANSAÇÃO
        // -------------------------------------------------

        const result = await db.runTransaction(async (transaction) => {
            // Todas as leituras são feitas antes das escritas.

            const [
                inicianteSnap,
                intermediarioSnap,
                condutaSnap,
                perfilSnap,
                activeSnap
            ] = await Promise.all([
                transaction.get(resultRefs.iniciante),
                transaction.get(resultRefs.intermediario),
                transaction.get(resultRefs.conduta),
                transaction.get(resultRefs.perfil),
                transaction.get(activeRef)
            ]);

            const results = {
                iniciante: inicianteSnap.exists
                    ? inicianteSnap.data()
                    : {},

                intermediario: intermediarioSnap.exists
                    ? intermediarioSnap.data()
                    : {},

                conduta: condutaSnap.exists
                    ? condutaSnap.data()
                    : {},

                perfil: perfilSnap.exists
                    ? perfilSnap.data()
                    : {}
            };

            // -------------------------------------------------
            // 5. VERIFICAR PRÉ-REQUISITOS
            // -------------------------------------------------

            if (!checkProgress(level, results)) {
                throw createError(
                    403,
                    "Você ainda não cumpriu os requisitos desta etapa."
                );
            }

            // -------------------------------------------------
            // 6. VERIFICAR TENTATIVA ATIVA
            // -------------------------------------------------

            let activeData = activeSnap.exists
                ? activeSnap.data()
                : null;

            let existingAttemptRef = null;
            let existingAttemptData = null;

            if (
                activeData &&
                isValidAttemptId(activeData.attemptId)
            ) {
                existingAttemptRef = getAttemptRef(
                    uid,
                    activeData.attemptId
                );

                const attemptSnap = await transaction.get(
                    existingAttemptRef
                );

                if (attemptSnap.exists) {
                    existingAttemptData = attemptSnap.data();
                }
            }

            // -------------------------------------------------
            // 7. REUTILIZAR TENTATIVA AINDA VÁLIDA
            // -------------------------------------------------

            if (
                existingAttemptData &&
                existingAttemptData.status === "pending" &&
                existingAttemptData.level === level &&
                existingAttemptData.uid === uid &&
                existingAttemptData.expiresAt &&
                existingAttemptData.expiresAt.toMillis() > now.toMillis()
            ) {
                return {
                    attemptId: activeData.attemptId,
                    expiresAt: existingAttemptData.expiresAt,
                    examExpiresAt:
                        existingAttemptData.examExpiresAt || null,
                    durationSeconds:
                        existingAttemptData.durationSeconds || null,
                    reused: true
                };
            }

            // -------------------------------------------------
            // 8. ENCERRAR TENTATIVA ANTIGA
            // -------------------------------------------------

            if (existingAttemptData?.status === "pending") {
                transaction.update(existingAttemptRef, {
                    status: "expired",
                    expiredAt: now,
                    updatedAt: now
                });
            }

            // -------------------------------------------------
            // 9. CONTROLAR INTERVALO ENTRE TENTATIVAS
            // -------------------------------------------------

            const currentResult = results[level] || {};
            const lastAttemptAt = currentResult.lastAttemptAt;

            if (
                lastAttemptAt &&
                typeof lastAttemptAt.toMillis === "function"
            ) {
                const elapsed =
                    now.toMillis() - lastAttemptAt.toMillis();

                if (elapsed < cooldownMilliseconds) {
                    const remainingMilliseconds =
                        cooldownMilliseconds - elapsed;

                    const remainingMinutes = Math.ceil(
                        remainingMilliseconds / 60000
                    );

                    throw createError(
                        429,
                        `Aguarde ${remainingMinutes} minuto(s) antes de tentar novamente.`
                    );
                }
            }

            // -------------------------------------------------
            // 10. CRIAR NOVA TENTATIVA
            // -------------------------------------------------

            const attemptId = createAttemptId();

            const attemptRef = getAttemptRef(uid, attemptId);

            const expiresAt = Timestamp.fromMillis(
                now.toMillis() + validityMilliseconds
            );

            const durationSeconds =
                CONFIG.examDurations[level];

            const examExpiresAt = getExamExpiration(
                level,
                now
            );

            const attemptData = {
                uid,
                level,
                attemptId,

                status: "pending",

                createdAt: now,
                updatedAt: now,
                expiresAt,

                durationSeconds,
                examExpiresAt,

                version: 1
            };

            transaction.set(attemptRef, attemptData);

            transaction.set(activeRef, {
                uid,
                level,
                attemptId,

                createdAt: now,
                expiresAt,

                status: "pending"
            });

            return {
                attemptId,
                expiresAt,
                examExpiresAt,
                durationSeconds,
                reused: false
            };
        });

        // -------------------------------------------------
        // 11. RESPOSTA
        // -------------------------------------------------

        return send(res, 200, {
            success: true,

            attemptId: result.attemptId,

            expiresAt: toIso(result.expiresAt),

            examExpiresAt: toIso(
                result.examExpiresAt
            ),

            durationSeconds: result.durationSeconds,

            validityMinutes: CONFIG.validityMinutes,

            reused: result.reused
        });

    } catch (error) {
        const status = error.status || 500;

        if (status >= 500) {
            console.error(
                "[start-test] Erro:",
                error
            );
        }

        return send(res, status, {
            success: false,
            message: status >= 500
                ? "Não foi possível iniciar a avaliação."
                : error.message
        });
    }
}
