
/* =========================================================
   CYBER NEXIS — CONSULTA DE STATUS OFICIAL
   Arquivo: api/test-status.js
   Endpoint: /api/test-status

   Responsabilidades:
   - Validar autenticação Firebase
   - Consultar resultados oficiais
   - Informar progressão das avaliações
   - Verificar aprovação da revisão N2
   - Verificar conclusão do perfil
   - Calcular elegibilidade do NEXUS
   - Não retornar respostas ou dados privados
========================================================= */

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import {
    getFirestore
} from "firebase-admin/firestore";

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
        "[test-status] Falha ao inicializar Firebase Admin:",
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
// FIRESTORE
// =========================================================

function getResultRef(uid, level) {
    return db
        .collection("users")
        .doc(uid)
        .collection("testResults")
        .doc(level);
}

// =========================================================
// DADOS PÚBLICOS E SANITIZADOS
// =========================================================

function getKnowledgeStatus(data = {}) {
    return {
        completed: data.completed === true,
        passed: data.passed === true,

        percentage:
            Number.isFinite(data.percentage)
                ? data.percentage
                : null,

        bestPercentage:
            Number.isFinite(data.bestPercentage)
                ? data.bestPercentage
                : null,

        attemptCount:
            Number.isInteger(data.attemptCount)
                ? data.attemptCount
                : 0
    };
}

function getConductStatus(data = {}) {
    const allowedReviewStatuses = [
        "pending",
        "approved",
        "rejected",
        "needs_guidance"
    ];

    const reviewStatus =
        allowedReviewStatuses.includes(data.reviewStatus)
            ? data.reviewStatus
            : "not_started";

    return {
        completed: data.completed === true,

        reviewStatus,

        passed:
            data.passed === true &&
            reviewStatus === "approved"
    };
}

function getProfileStatus(data = {}) {
    const allowedProfiles = [
        "analista",
        "executor",
        "colaborador",
        "especialista"
    ];

    const profile =
        allowedProfiles.includes(data.profile)
            ? data.profile
            : null;

    return {
        completed: data.completed === true,
        passed: data.passed === true,
        profile
    };
}

// =========================================================
// ELEGIBILIDADE OFICIAL DO NEXUS
// =========================================================

function calculateNexusEligibility(status) {
    return (
        status.iniciante.passed === true &&
        status.intermediario.passed === true &&

        status.conduta.completed === true &&
        status.conduta.reviewStatus === "approved" &&
        status.conduta.passed === true &&

        status.perfil.completed === true &&
        status.perfil.passed === true
    );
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
            "[test-status] Firebase indisponível:",
            firebaseInitError?.message
        );

        return send(res, 500, {
            success: false,
            message: "Serviço temporariamente indisponível."
        });
    }

    try {
        // -------------------------------------------------
        // 1. AUTENTICAR
        // -------------------------------------------------

        const decodedToken = await authenticate(req);
        const uid = decodedToken.uid;

        // -------------------------------------------------
        // 2. CONSULTAR RESULTADOS OFICIAIS
        // -------------------------------------------------

        const [
            inicianteSnap,
            intermediarioSnap,
            condutaSnap,
            perfilSnap
        ] = await Promise.all([
            getResultRef(uid, "iniciante").get(),
            getResultRef(uid, "intermediario").get(),
            getResultRef(uid, "conduta").get(),
            getResultRef(uid, "perfil").get()
        ]);

        const inicianteData = inicianteSnap.exists
            ? inicianteSnap.data()
            : {};

        const intermediarioData = intermediarioSnap.exists
            ? intermediarioSnap.data()
            : {};

        const condutaData = condutaSnap.exists
            ? condutaSnap.data()
            : {};

        const perfilData = perfilSnap.exists
            ? perfilSnap.data()
            : {};

        // -------------------------------------------------
        // 3. MONTAR STATUS SANITIZADO
        // -------------------------------------------------

        const status = {
            iniciante: getKnowledgeStatus(
                inicianteData
            ),

            intermediario: getKnowledgeStatus(
                intermediarioData
            ),

            conduta: getConductStatus(
                condutaData
            ),

            perfil: getProfileStatus(
                perfilData
            )
        };

        // -------------------------------------------------
        // 4. VERIFICAR ELEGIBILIDADE
        // -------------------------------------------------

        const nexusEligible =
            calculateNexusEligibility(status);

        // -------------------------------------------------
        // 5. PROGRESSO GERAL
        // -------------------------------------------------

        const completedCount = [
            status.iniciante.passed,
            status.intermediario.passed,
            status.conduta.completed &&
                status.conduta.reviewStatus === "approved",
            status.perfil.completed &&
                status.perfil.passed
        ].filter(Boolean).length;

        const progress = {
            completedCount,
            totalSteps: 4,

            percentage: Math.round(
                (completedCount / 4) * 100
            )
        };

        // -------------------------------------------------
        // 6. RESPOSTA
        // -------------------------------------------------

        return send(res, 200, {
            success: true,

            status,

            nexusEligible,

            progress
        });

    } catch (error) {
        const status = error.status || 500;

        if (status >= 500) {
            console.error(
                "[test-status] Erro:",
                error
            );
        }

        return send(res, status, {
            success: false,
            message: status >= 500
                ? "Não foi possível consultar seu progresso."
                : error.message
        });
    }
}
