
/* =========================================================
   CYBER NEXIS — CONSULTA DE STATUS OFICIAL
   Arquivo: api/test-status.js

   Retorna somente o status necessário para a interface.
   Não retorna respostas, gabaritos ou dados privados.
========================================================= */

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import { getFirestore } from "firebase-admin/firestore";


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


function sendError(res, status, message) {
    return res.status(status).json({
        success: false,
        message
    });
}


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
        if (!projectId || !clientEmail || !privateKey) {
            return sendError(
                res,
                500,
                "Configuração do servidor incompleta."
            );
        }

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

        const resultsRef = db
            .collection("users")
            .doc(uid)
            .collection("testResults");

        const levels = [
            "iniciante",
            "intermediario",
            "conduta",
            "perfil"
        ];

        const snapshots = await Promise.all(
            levels.map((level) => resultsRef.doc(level).get())
        );

        const raw = {};

        levels.forEach((level, index) => {
            raw[level] = snapshots[index].exists
                ? snapshots[index].data()
                : null;
        });

        const status = {
            iniciante: {
                passed: raw.iniciante?.passed === true,
                completed: raw.iniciante?.passed === true,
                lastPercentage:
                    Number.isFinite(raw.iniciante?.lastPercentage)
                        ? raw.iniciante.lastPercentage
                        : null
            },

            intermediario: {
                passed: raw.intermediario?.passed === true,
                completed: raw.intermediario?.passed === true,
                lastPercentage:
                    Number.isFinite(raw.intermediario?.lastPercentage)
                        ? raw.intermediario.lastPercentage
                        : null
            },

            conduta: {
                completed: raw.conduta?.completed === true,
                passed: raw.conduta?.passed === true,
                reviewStatus:
                    raw.conduta?.reviewStatus || "not_started"
            },

            perfil: {
                completed: raw.perfil?.completed === true,
                passed: raw.perfil?.passed === true,
                profile:
                    typeof raw.perfil?.profile === "string"
                        ? raw.perfil.profile
                        : null
            }
        };

        return res.status(200).json({
            success: true,
            status
        });

    } catch (error) {
        console.error("Erro em /api/test-status:", error);

        return sendError(
            res,
            500,
            "Não foi possível consultar o progresso."
        );
    }
}
