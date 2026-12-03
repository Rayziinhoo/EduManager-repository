
"use client"

import { RootState } from "../redux/store";

import Footer from "../components/Footer";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import { useDispatch, useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, ReactNode } from "react";

import { logout } from "../redux/slices/authSlice";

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

    const perfil = identificarPerfil(usuario);

    const autenticado =
        !!usuario && !!token && !!perfil;

    const acessoPermitido = podeAcessarRota(

        usuario,

        pathname
    );

    useEffect(() => {

        if (!autenticado) {

            dispatch(logout());

            router.replace("/login");

            return;
        }

        if (!acessoPermitido) {

            router.replace("/home");
        }

    }, [

        autenticado,

        acessoPermitido,

        router,

        dispatch

    ]);

    if (!autenticado || !acessoPermitido) {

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
