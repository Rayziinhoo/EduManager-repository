
'use client'

import Cookies from "js-cookie";

export function obterExpiracaoToken(
    token: string
): number | null {

    try {

        const partes = token.split(".");

        if (partes.length !== 3) {
            return null;
        }

        const payload = partes[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const dados = JSON.parse(atob(payload));

        if (
            typeof dados.exp !== "number" ||
            !Number.isFinite(dados.exp)
        ) {
            return null;
        }

        return dados.exp * 1000;

    } catch {

        return null;
    }
}

export function salvarToken(token: string): void {

    const expiracao = obterExpiracaoToken(token);

    if (expiracao === null || expiracao <= Date.now()) {

        throw new Error("Token inválido ou expirado!");
    }

    Cookies.set("token", token, {

        expires: new Date(expiracao),

        secure: window.location.protocol === "https:",

        sameSite: "lax",

        path: "/"
    });

    Cookies.remove("usuario", { path: "/" });
}

export function obterToken(): string {

    const token = Cookies.get("token") ?? "";

    const expiracao = obterExpiracaoToken(token);

    if (expiracao === null || expiracao <= Date.now()) {

        return "";
    }

    return token;
}

export function limparSessao(): void {

    Cookies.remove("token", { path: "/" });

    Cookies.remove("usuario", { path: "/" });
}
