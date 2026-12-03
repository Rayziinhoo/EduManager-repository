
"use client"

import { RootState } from "../redux/store";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import { useDispatch, useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, ReactNode } from "react";

import { login, logout } from "../redux/slices/authSlice";
import { buscarUsuarioLogado } from "../services/usuarioService";

import {
    obterToken,
    limparSessao,
    obterExpiracaoToken
} from "../services/sessaoService";

import {
    identificarPerfil,
    podeAcessarRota
} from "../services/permissaoService";

export default function SistemaLayout(
    { children }: { children: ReactNode }
) {

    const usuario = useSelector(
        (state: RootState) => state.auth.usuario
    );

    const token = useSelector(
        (state: RootState) => state.auth.token
    );

    const router = useRouter();

    const pathname = usePathname();

    const dispatch = useDispatch();

    const [carregando, setCarregando] = useState(true);

    const perfil = identificarPerfil(usuario);

    const acessoPermitido = podeAcessarRota(
        usuario,
        pathname
    );

    useEffect(() => {

        let ativo = true;

        const recuperarSessao = async () => {

            try {

                const tokenRecuperado = obterToken();

                if (!tokenRecuperado) {

                    limparSessao();

                    dispatch(logout());

                    return;
                }

                const usuarioLogado =
                    await buscarUsuarioLogado();

                if (
                    ativo &&
                    obterToken() === tokenRecuperado
                ) {

                    dispatch(login({

                        token: tokenRecuperado,

                        usuario: { ...usuarioLogado }

                    }));
                }

            } catch {

                if (ativo) {

                    limparSessao();

                    dispatch(logout());
                }

            } finally {

                if (ativo) {

                    setCarregando(false);
                }
            }
        }

        recuperarSessao();

        return () => {

            ativo = false;
        };

    }, [dispatch]);

    useEffect(() => {

        if (carregando) {

            return;
        }

        if (!usuario || !token || !perfil) {

            limparSessao();

            dispatch(logout());

            router.replace("/login");

            return;
        }

        if (!acessoPermitido) {

            router.replace("/home");
        }

    }, [
        usuario,
        token,
        perfil,
        acessoPermitido,
        carregando,
        router,
        dispatch
    ]);

    useEffect(() => {

        if (!token) {

            return;
        }

        const expiracao = obterExpiracaoToken(token);

        const encerrarSessao = () => {

            limparSessao();

            dispatch(logout());

            router.replace("/login");
        }

        if (
            expiracao === null ||
            expiracao <= Date.now()
        ) {

            encerrarSessao();

            return;
        }

        const tempoRestante =
            expiracao - Date.now();

        const temporizador = setTimeout(
            encerrarSessao,
            tempoRestante
        );

        return () => {

            clearTimeout(temporizador);
        };

    }, [token, dispatch, router]);

    if (carregando) {

        return (

            <div className="min-h-screen flex items-center justify-center bg-cyan-50">

                <p className="text-purple-900 font-semibold">

                    Verificando sessão...

                </p>

            </div>

        );
    }

    if (
        !usuario ||
        !token ||
        !perfil ||
        !acessoPermitido
    ) {

        return null;
    }

    return (

        <div className="flex min-h-screen bg-cyan-50">

            <Sidebar/>

            <div className="flex-1 flex flex-col">

                <Header/>

                <main className="flex-1 p-8 overflow-y-auto">

                    {children}

                </main>

                <Footer/>

            </div>

        </div>

    );
}
