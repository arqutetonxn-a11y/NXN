
"use strict";

import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    updateProfile,
    deleteUser
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";

import {
    doc,
    runTransaction,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

(function () {
    if (window.__CYBER_NEXIS_REGISTER_INITIALIZED__) return;

    window.__CYBER_NEXIS_REGISTER_INITIALIZED__ = true;

    const $ = (id) => document.getElementById(id);

    function showMessage(message, type) {
        const element = $("registerMessage");
        if (!element) return;

        element.textContent = message;
        element.classList.remove("is-error", "is-success", "is-info");
        element.classList.add("is-" + type);
        element.hidden = false;
    }

    function clearMessage() {
        const element = $("registerMessage");
        if (!element) return;

        element.textContent = "";
        element.classList.remove("is-error", "is-success", "is-info");
    }

    function setupPasswordToggle(inputId, buttonId) {
        const input = $(inputId);
        const button = $(buttonId);

        if (!input || !button) return;

        button.addEventListener("click", () => {
            const show = input.type === "password";

            input.type = show ? "text" : "password";

            button.setAttribute("aria-pressed", String(show));
            button.setAttribute(
                "aria-label",
                show ? "Ocultar senha" : "Mostrar senha"
            );
        });
    }

    function getPasswordStrength(password) {
        if (!password) return 0;

        let score = 0;

        if (password.length >= 8) score++;
        if (password.length >= 12) score++;

        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
            score++;
        }

        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (password.length < 8) return 1;
        if (score <= 2) return 2;
        if (score <= 3) return 3;

        return 4;
    }

    function updatePasswordStrength() {
        const password = $("registerPassword");
        const text = $("passwordStrengthText");

        const bars = document.querySelectorAll(
            "#passwordStrength .strength-bars span"
        );

        if (!password || !text) return;

        const strength = getPasswordStrength(password.value);

        const labels = [
            "Mínimo de 8 caracteres",
            "Muito fraca",
            "Fraca",
            "Razoável",
            "Forte"
        ];

        text.textContent = labels[strength];

        bars.forEach((bar, index) => {
            bar.classList.toggle("active", index < strength);
        });
    }

    function friendlyError(error) {
        const messages = {
            "auth/email-already-in-use":
                "Este e-mail já possui uma conta. Entre ou recupere sua senha.",

            "auth/invalid-email":
                "O endereço de e-mail é inválido.",

            "auth/weak-password":
                "A senha não atende aos requisitos de segurança do Firebase.",

            "auth/operation-not-allowed":
                "O cadastro por e-mail e senha não está ativado no Firebase.",

            "auth/network-request-failed":
                "Falha de conexão. Verifique a internet e tente novamente.",

            "auth/too-many-requests":
                "Muitas tentativas. Aguarde antes de tentar novamente.",

            "auth/invalid-api-key":
                "A configuração do Firebase precisa ser verificada."
        };

        return messages[error.code] ||
            "Não foi possível criar a conta. Verifique a conexão e tente novamente.";
    }

    // Cria o perfil e reserva o nome em uma única transação.
    async function createParticipantProfile(user, displayName, username) {
        const profileRef = doc(db, "users", user.uid);
        const usernameRef = doc(db, "usernames", username);

        await runTransaction(db, async (transaction) => {
            // Todas as leituras acontecem antes das gravações.
            const profileSnapshot = await transaction.get(profileRef);
            const usernameSnapshot = await transaction.get(usernameRef);

            if (profileSnapshot.exists()) {
                throw new Error("PROFILE_ALREADY_EXISTS");
            }

            if (usernameSnapshot.exists()) {
                throw new Error("USERNAME_TAKEN");
            }

            const timestamp = serverTimestamp();

            transaction.set(profileRef, {
                displayName: displayName,
                username: username,
                createdAt: timestamp,
                updatedAt: timestamp
            });

            transaction.set(usernameRef, {
                uid: user.uid,
                createdAt: timestamp
            });
        });
    }

    function initRegisterForm() {
        const form = $("registerForm");

        if (!form) return;

        const name = $("registerName");
        const username = $("registerUsername");
        const email = $("registerEmail");
        const password = $("registerPassword");
        const confirmation = $("confirmPassword");
        const acceptRules = $("acceptRules");

        const submitButton = form.querySelector('[type="submit"]');

        if (![name, username, email, password, confirmation, acceptRules]
            .every(Boolean)) {
            console.error(
                "CYBER NEXIS: campos do cadastro não encontrados."
            );
            return;
        }

        [
            name,
            username,
            email,
            password,
            confirmation
        ].forEach((field) => {
            field.addEventListener("input", clearMessage);
        });

        acceptRules.addEventListener("change", clearMessage);
        password.addEventListener("input", updatePasswordStrength);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            clearMessage();

            const fullName = name.value.trim();
            const userName = username.value.trim().toLowerCase();
            const userEmail = email.value.trim();
            const userPassword = password.value;

            if (fullName.length < 3 || fullName.length > 100) {
                showMessage(
                    "Informe seu nome completo (3 a 100 caracteres).",
                    "error"
                );
                name.focus();
                return;
            }

            if (!/^[a-z0-9_.-]{3,30}$/.test(userName)) {
                showMessage(
                    "O usuário deve ter de 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou underline.",
                    "error"
                );
                username.focus();
                return;
            }

            if (
                userEmail.length > 120 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)
            ) {
                showMessage(
                    "Digite um endereço de e-mail válido.",
                    "error"
                );
                email.focus();
                return;
            }

            if (
                userPassword.length < 8 ||
                userPassword.length > 128
            ) {
                showMessage(
                    "A senha deve ter entre 8 e 128 caracteres.",
                    "error"
                );
                password.focus();
                return;
            }

            if (userPassword !== confirmation.value) {
                showMessage(
                    "As senhas digitadas não coincidem.",
                    "error"
                );
                confirmation.focus();
                return;
            }

            if (!acceptRules.checked) {
                showMessage(
                    "Você precisa aceitar as regras do CYBER NEXIS.",
                    "error"
                );
                acceptRules.focus();
                return;
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.setAttribute("aria-busy", "true");
            }

            let createdUser = null;

            try {
                // 1. Cria a conta de autenticação.
                const credential = await createUserWithEmailAndPassword(
                    auth,
                    userEmail,
                    userPassword
                );

                createdUser = credential.user;

                // 2. Atualiza o nome de exibição no Authentication.
                await updateProfile(createdUser, {
                    displayName: fullName
                });

                // 3. Cria o perfil e reserva o nome no Firestore.
                await createParticipantProfile(
                    createdUser,
                    fullName,
                    userName
                );

                showMessage(
                    "Conta e perfil criados com sucesso! Redirecionando...",
                    "success"
                );

                form.reset();
                updatePasswordStrength();

                window.setTimeout(() => {
                    window.location.replace("nexus.html");
                }, 1200);

            } catch (error) {
                console.error(
                    "Erro no cadastro CYBER NEXIS:",
                    error.code || error.message
                );

                // Se a criação do perfil falhar, tenta remover
                // a conta recém-criada para evitar cadastro incompleto.
                if (createdUser) {
                    try {
                        await deleteUser(createdUser);
                        console.info(
                            "CYBER NEXIS: conta incompleta revertida."
                        );
                    } catch (rollbackError) {
                        console.error(
                            "Não foi possível reverter a conta:",
                            rollbackError.code
                        );
                    }
                }

                if (error.message === "USERNAME_TAKEN") {
                    showMessage(
                        "Este nome de usuário já está em uso. Escolha outro.",
                        "error"
                    );
                    username.focus();

                } else if (error.message === "PROFILE_ALREADY_EXISTS") {
                    showMessage(
                        "Já existe um perfil associado a esta conta.",
                        "error"
                    );

                } else {
                    showMessage(
                        friendlyError(error),
                        "error"
                    );
                }

            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.removeAttribute("aria-busy");
                }
            }
        });
    }

    function initRegister() {
        setupPasswordToggle(
            "registerPassword",
            "toggleRegisterPassword"
        );

        setupPasswordToggle(
            "confirmPassword",
            "toggleConfirmPassword"
        );

        initRegisterForm();
        updatePasswordStrength();

        const year = $("currentYear");

        if (year) {
            year.textContent = String(new Date().getFullYear());
        }

        console.info(
            "CYBER NEXIS: cadastro com Firebase Auth e Firestore inicializado."
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initRegister,
            { once: true }
        );
    } else {
        initRegister();
    }
})();
