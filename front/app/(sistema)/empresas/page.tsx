
"use client"

import { buscarListaEmpresa } from "@/app/services/empresaService";
import { administradorGlobal } from "@/app/services/permissaoService";
import { Empresa } from "@/app/types/empresa";
import { RootState } from "@/app/redux/store";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function Empresas() {

    const [empresas, setEmpresas] = useState<Empresa[]>([]);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState(false);

    const usuario = useSelector(
        (state: RootState) => state.auth.usuario
    );

    const podeGerenciar = administradorGlobal(usuario);

    useEffect(() => {

        let ativo = true;

        const carregarDados = async () => {

            try {

                const dados = await buscarListaEmpresa();

                if (ativo) {

                    setEmpresas(dados);
                }

            } catch {

                if (ativo) {

                    setErro(true);
                }

            } finally {

                if (ativo) {

                    setCarregando(false);
                }
            }
        }

        carregarDados();

        return () => {

            ativo = false;
        };

    }, []);

    const formatarCnpj = (cnpj: string) => {

        return cnpj.replace(

            /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,

            "$1.$2.$3/$4-$5"
        );
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-2xl font-bold text-purple-900">

                    {podeGerenciar
                        ? "Gestão de empresas"
                        : "Minha empresa"}

                </h1>

                {podeGerenciar && (

                    <Link
                        href="/empresas/novo"
                        className="bg-purple-900 hover:bg-purple-800 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                    >

                        Nova empresa

                    </Link>

                )}

            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-blue-900/20 overflow-hidden">

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-cyan-100">

                            <tr>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">

                                    Código

                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">

                                    Razão social

                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">

                                    Nome fantasia

                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">

                                    CNPJ

                                </th>

                                {podeGerenciar && (

                                    <th className="px-4 py-3 text-sm font-medium text-purple-900">

                                        Ações

                                    </th>

                                )}

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-blue-900/10">

                            {empresas.map((empresa) => (

                                <tr
                                    key={empresa.id}
                                    className="hover:bg-cyan-50"
                                >

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {empresa.id}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {empresa.razaoSocial}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {empresa.nomeFantasia}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {formatarCnpj(empresa.cnpj)}

                                    </td>

                                    {podeGerenciar && (

                                        <td className="px-6 py-4 text-sm font-medium text-slate-800">

                                            <Link
                                                href={`/empresas/${empresa.id}/editar`}
                                                className="text-purple-900 hover:underline"
                                            >

                                                Editar

                                            </Link>

                                        </td>

                                    )}

                                </tr>

                            ))}

                            {carregando && (

                                <tr>

                                    <td
                                        colSpan={podeGerenciar ? 5 : 4}
                                        className="px-6 py-12 text-center text-slate-900 italic"
                                    >

                                        Carregando dados...

                                    </td>

                                </tr>

                            )}

                            {erro && (

                                <tr>

                                    <td
                                        colSpan={podeGerenciar ? 5 : 4}
                                        className="px-6 py-12 text-center text-red-600"
                                    >

                                        Erro ao carregar empresas!

                                    </td>

                                </tr>

                            )}

                            {!carregando &&
                                !erro &&
                                empresas.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={podeGerenciar ? 5 : 4}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            Nenhuma empresa encontrada!

                                        </td>

                                    </tr>

                                )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    );
}
