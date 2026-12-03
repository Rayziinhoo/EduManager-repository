
"use client"

import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

import {

    administrador,

    administradorGlobal,

    professor

} from "../services/permissaoService";

export default function Sidebar() {

    const usuario = useSelector(
        (state: RootState) => state.auth.usuario
    );

    return (

        <aside className="w-64 min-h-screen bg-purple-900 border-r border-purple-950 flex flex-col p-6 shadow-lg">

            <div className="text-xl font-bold text-cyan-100 tracking-wide mb-8 px-2 flex items-center space-x-2">

                <span className="w-3 h-3 bg-cyan-400 rounded-full inline-block">

                </span>

                <span>

                    Edu Manager

                </span>

            </div>

            <nav className="flex flex-col space-y-2">

                <Link
                    href="/home"
                    className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                >

                    Home

                </Link>

                {administrador(usuario) && (

                    <Link
                        href="/empresas"
                        className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                    >

                        {administradorGlobal(usuario)
                            ? "Empresas"
                            : "Minha empresa"}

                    </Link>

                )}

                {administrador(usuario) && (

                    <Link
                        href="/usuarios"
                        className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                    >

                        Usuários

                    </Link>

                )}

                {(administrador(usuario) || professor(usuario)) && (

                    <Link
                        href="/turmas"
                        className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                    >

                        Turmas

                    </Link>

                )}

                {(administrador(usuario) || professor(usuario)) && (

                    <Link
                        href="/alunos"
                        className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                    >

                        Alunos

                    </Link>

                )}


                {(administrador(usuario) || professor(usuario)) && (

                    <Link
                        href="/matriculas"
                        className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                    >

                        Matrículas

                    </Link>

                )}


                {professor(usuario) && (

                    <Link
                        href="/notas"
                        className="flex items-center px-4 py-3 text-cyan-200 hover:text-white hover:bg-purple-800 rounded-xl transition-all duration-200 font-semibold"
                    >

                        Notas

                    </Link>

                )}

            </nav>

        </aside>

    );
}
