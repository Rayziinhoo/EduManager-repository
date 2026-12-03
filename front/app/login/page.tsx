
"use client"

import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useRef, useState } from "react";

import {
    armazenarToken,
    login,
    logout
} from "../redux/slices/authSlice";

import { store } from "../redux/store";
import { buscarUsuarioLogado } from "../services/usuarioService";
import { loginBack } from "../services/authService";
import { identificarPerfil } from "../services/permissaoService";

import axios from "axios";

export default function Login() {

    const router = useRouter();

    const dispatch = useDispatch();

    const [autenticando, setAutenticando] =
        useState(false);

    const loginEmAndamento = useRef(false);

    const handlerLogin = async (
        formData: FormData
    ) => {

        if (loginEmAndamento.current) {

            return;
        }

        const emailTela =
            formData.get("email")?.toString().trim() ?? "";

        const senhaTela =
            formData.get("senha")?.toString() ?? "";

        if (!emailTela || !senhaTela) {

            alert("Preencha o e-mail e a senha!");

            return;
        }

        try {

            loginEmAndamento.current = true;

            setAutenticando(true);

            dispatch(logout());

            const loginResposta = await loginBack(

                emailTela,

                senhaTela
            );

            if (
                !loginResposta ||
                typeof loginResposta.token !== "string" ||
                !loginResposta.token.trim()
            ) {

                throw new Error("Token inválido!");
            }

            dispatch(

                armazenarToken(loginResposta.token)
            );

            const usuarioLogado =
                await buscarUsuarioLogado();

            if (
                !usuarioLogado ||
                !identificarPerfil(usuarioLogado)
            ) {

                throw new Error("Perfil de usuário inválido!");
            }

            if (
                store.getState().auth.token !==
                loginResposta.token
            ) {

                throw new Error("Sessão encerrada!");
            }

            dispatch(

                login({

                    token: loginResposta.token,

                    usuario: { ...usuarioLogado }

                })
            );

            router.replace("/home");

        } catch (error) {

            dispatch(logout());

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 401) {

                    alert("Credenciais inválidas ou sessão expirada!");

                } else if (error.response?.status === 403) {

                    alert("Usuário sem permissão de acesso!");

                } else if (!error.response) {

                    alert("Não foi possível conectar ao servidor!");

                } else {

                    alert("Erro ao realizar o login!");
                }

            } else {

                alert("Erro ao acessar o sistema!");
            }

        } finally {

            loginEmAndamento.current = false;

            setAutenticando(false);
        }
    }

    return (

        <div className="min-h-screen flex items-center justify-center bg-cyan-50">

            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-blue-900/20">

                <div className="mb-6 text-center">

                    <h1 className="text-2xl font-bold text-purple-900">
                        Entrar no Sistema
                    </h1>

                    <p className="text-sm text-slate-900">
                        Insira suas credenciais para acessar o painel
                    </p>

                </div>

                <form action={handlerLogin} className="flex flex-col gap-4">

                    <div className="flex flex-col gap-1">

                        <label className="text-sm font-medium text-purple-900">
                            E-mail
                        </label>

                        <input
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="Digite seu e-mail"
                            className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                        />

                    </div>

                    <div className="flex flex-col gap-1">

                        <label className="text-sm font-medium text-purple-900">
                            Senha
                        </label>

                        <input
                            name="senha"
                            type="password"
                            required
                            autoComplete="current-password"
                            placeholder="Digite sua senha"
                            className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={autenticando}
                        className="mt-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold py-2 rounded-lg transition-colors"
                    >
                        {autenticando ? "Entrando..." : "Entrar"}
                    </button>

                </form>

            </div>

        </div>
    );
}
