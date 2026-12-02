
/* =========================================================
   CYBER NEXIS — INÍCIO SEGURO DAS AVALIAÇÕES
   Arquivo: api/start-test.js

   N0: início livre
   N1: exige N0 aprovado
   N2: exige N1 aprovado
   Perfil: exige N2 aprovado por revisão humana

   Tentativa:
   - Validade: 30 minutos
   - Cooldown: 10 minutos
========================================================= */

import { randomBytes } from "node:crypto";

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import {
    getFirestore,
    FieldValue,
    Timestamp
} from "firebase-admin/firestore";


const CONFIG = {
    cooldownMinutes: 10,
    validityMinutes: 30,

    levels: [
        "iniciante",
        "intermediario",
        "conduta",
        "perfil"
    ]
};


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

function getBearerToken(req) {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) return null;

    return header.slice(7).trim();
}

function validLevel(level) {
    return CONFIG.levels.includes(level);
}

function createAttemptId() {
    return randomBytes(10).toString("hex");
}

function getPrerequisite(level) {
    if (level === "intermediario") return "iniciante";
    if (level === "conduta") return "intermediario";
    if (level === "perfil") return "conduta";

    return null;
}

function hasPrerequisite(level, data) {
    if (level === "intermediario") {
        return data.iniciante?.passed === true;
    }

    if (level === "conduta") {
        return data.intermediario?.passed === true;
    }

    if (level === "perfil") {
        return (
            data.conduta?.completed === true &&
            data.conduta?.reviewStatus === "approved" &&
            data.conduta?.passed === true
        );
    }

    return true;
}


/* =====================================================
   ENDPOINT
===================================================== */

export default async function handler(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return sendError(
            res,
            405,
            "Método não permitido."
        );
    }

    try {
        if (!projectId || !clientEmail || !privateKey) {
            return sendError(
                res,
                500,
                "Configuração do servidor incompleta."
            );
        }

        const token = getBearerToken(req);

        if (!token) {
            return sendError(
                res,
                401,
                "Autenticação necessária."
            );
        }

        let decodedToken;

        try {
            decodedToken = await auth.verifyIdToken(token, true);
        } catch (error) {
            return sendError(
                res,
                401,
                "Sessão inválida ou expirada. Entre novamente."
            );
        }

        const uid = decodedToken.uid;
        const level = req.body?.level;

        if (!validLevel(level)) {
            return sendError(
                res,
                400,
                "Etapa de avaliação inválida."
            );
        }

        const userRef = db.collection("users").doc(uid);

        const resultsCollection = userRef.collection("testResults");
        const attemptCollection = userRef.collection("testAttempts");
        const activeCollection = userRef.collection("activeTestAttempts");

        const resultRef = resultsCollection.doc(level);
        const activeRef = activeCollection.doc(level);

        const prerequisite = getPrerequisite(level);
        const prerequisiteRef = prerequisite
            ? resultsCollection.doc(prerequisite)
            : null;

        const attemptId = createAttemptId();
        const attemptRef = attemptCollection.doc(attemptId);

        const now = Date.now();

        const expiresAt = Timestamp.fromMillis(
            now + CONFIG.validityMinutes * 60 * 1000
        );

        const outcome = await db.runTransaction(
            async (transaction) => {
                const resultSnap = await transaction.get(resultRef);
                const activeSnap = await transaction.get(activeRef);

                let prerequisiteSnap = null;

                if (prerequisiteRef) {
                    prerequisiteSnap = await transaction.get(
                        prerequisiteRef
                    );
                }

                let activeAttemptSnap = null;
                let activeAttemptRef = null;

                const activeData = activeSnap.exists
                    ? activeSnap.data()
                    : null;

                if (
                    activeData &&
                    typeof activeData.attemptId === "string" &&
                    /^[a-f0-9]{20}$/i.test(activeData.attemptId)
                ) {
                    activeAttemptRef = attemptCollection.doc(
                        activeData.attemptId
                    );

                    activeAttemptSnap = await transaction.get(
                        activeAttemptRef
                    );
                }

                // Recuperar tentativa ativa válida.
                if (
                    activeData &&
                    activeData.uid === uid &&
                    activeData.level === level &&
                    activeAttemptSnap?.exists
                ) {
                    const attemptData = activeAttemptSnap.data();

                    const validPending =
                        attemptData.uid === uid &&
                        attemptData.level === level &&
                        attemptData.status === "pending" &&
                        attemptData.expiresAt?.toMillis?.() > now;

                    if (validPending) {
                        return {
                            reused: true,
                            attemptId: activeData.attemptId,
                            expiresAt: attemptData.expiresAt
                        };
                    }

                    if (attemptData.status === "pending") {
                        transaction.update(activeAttemptRef, {
                            status: "expired",
                            expiredAt: FieldValue.serverTimestamp()
                        });
                    }

                    transaction.delete(activeRef);
                } else if (activeSnap.exists) {
                    transaction.delete(activeRef);
                }

                // Verificar progressão oficial.
                const prerequisiteData = prerequisiteSnap?.exists
                    ? prerequisiteSnap.data()
                    : null;

                const currentData = resultSnap.exists
                    ? resultSnap.data()
                    : null;

                const progress = {
                    iniciante: level === "iniciante"
                        ? null
                        : prerequisite === "iniciante"
                            ? prerequisiteData
                            : null,

                    intermediario:
                        level === "conduta" || level === "perfil"
                            ? prerequisiteData
                            : null,

                    conduta:
                        level === "perfil"
                            ? prerequisiteData
                            : null
                };

                if (level !== "iniciante") {
                    const gate = {
                        iniciante:
                            level === "intermediario"
                                ? prerequisiteData
                                : null,

                        intermediario:
                            level === "conduta"
                                ? prerequisiteData
                                : level === "perfil"
                                    ? await transaction.get(
                                        resultsCollection.doc("intermediario")
                                    ).then((snap) => snap.exists ? snap.data() : null)
                                    : null,

                        conduta:
                            level === "perfil"
                                ? prerequisiteData
                                : null
                    };

                    if (!hasPrerequisite(level, gate)) {
                        return {
                            error: "PROGRESSION_REQUIRED"
                        };
                    }
                }

                // Cooldown da etapa.
                const lastAttemptAt = currentData?.lastAttemptAt;

                if (lastAttemptAt?.toMillis) {
                    const cooldownEnd =
                        lastAttemptAt.toMillis() +
                        CONFIG.cooldownMinutes * 60 * 1000;

                    if (cooldownEnd > now) {
                        return {
                            error: "COOLDOWN",
                            remainingSeconds:
                                Math.ceil((cooldownEnd - now) / 1000)
                        };
                    }
                }

                // Criar nova tentativa.
                transaction.set(attemptRef, {
                    uid,
                    level,
                    status: "pending",
                    createdAt: FieldValue.serverTimestamp(),
                    expiresAt
                });

                transaction.set(activeRef, {
                    uid,
                    level,
                    attemptId,
                    createdAt: FieldValue.serverTimestamp(),
                    expiresAt
                });

                return {
                    reused: false,
                    attemptId,
                    expiresAt
                };
            }
        );

        if (outcome.error === "PROGRESSION_REQUIRED") {
            return sendError(
                res,
                403,
                level === "perfil"
                    ? "A aprovação oficial da etapa N2 é necessária antes do Perfil Técnico."
                    : "Você precisa concluir a etapa anterior antes de continuar."
            );
        }

        if (outcome.error === "COOLDOWN") {
            return sendError(
                res,
                429,
                "Aguarde antes de iniciar outra tentativa.",
                {
                    remainingSeconds: outcome.remainingSeconds,
                    cooldownMinutes: CONFIG.cooldownMinutes
                }
            );
        }

        return res.status(outcome.reused ? 200 : 201).json({
            success: true,
            message: outcome.reused
                ? "Tentativa ativa recuperada."
                : "Avaliação iniciada.",
            level,
            attemptId: outcome.attemptId,
            expiresAt: outcome.expiresAt.toDate().toISOString(),
            validityMinutes: CONFIG.validityMinutes,
            reused: outcome.reused
        });

    } catch (error) {
        console.error("Erro em /api/start-test:", error);

        return sendError(
            res,
            500,
            "Não foi possível iniciar a avaliação."
        );
    }
}
