
"use client"

import {
    atualizarStatusUsuario,
    buscarListaUsuario,
    deletarUsuario
} from "@/app/services/usuarioService";

import { buscarListaEmpresa } from "@/app/services/empresaService";
import { Usuario } from "@/app/types/usuario";
import { Empresa } from "@/app/types/empresa";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Usuarios() {

    const [usuarios, setUsuarios] =
        useState<Usuario[]>([]);

    const [empresas, setEmpresas] =
        useState<Empresa[]>([]);

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState(false);

    const [processando, setProcessando] =
        useState<number | null>(null);

    useEffect(() => {

        carregarDados();

    }, []);

    const carregarDados = async () => {

        try {

            setCarregando(true);

            setErro(false);

            const [dadosUsuarios, dadosEmpresas] =
                await Promise.all([

                    buscarListaUsuario(),

                    buscarListaEmpresa()
                ]);

            setUsuarios(

                dadosUsuarios.filter(

                    usuario =>
                        usuario.role === "ROLE_USER" &&
                        usuario.status !== "EXCLUIDO"
                )
            );

            setEmpresas(dadosEmpresas);

        } catch {

            setErro(true);

        } finally {

            setCarregando(false);
        }
    }

    const buscarNomeEmpresa = (
        empresaId?: number | null
    ): string => {

        if (empresaId === null) {

            return "Sem vínculo";
        }

        if (empresaId === undefined) {

            return "Não informado";
        }

        const empresa = empresas.find(

            item => item.id === empresaId
        );

        return empresa?.nomeFantasia ??
            "Empresa " + empresaId;
    }

    const handleDeletarUsuario = async (
        usuario: Usuario
    ) => {

        if (
            usuario.id === null ||
            processando !== null
        ) {

            return;
        }

        const confirmar = window.confirm(

            "Deseja realmente excluir o usuário " +
            usuario.nome + "?"
        );

        if (!confirmar) {

            return;
        }

        try {

            setProcessando(usuario.id);

            await deletarUsuario(usuario.id);

            alert("Excluído com sucesso!");

            await carregarDados();

        } catch {

            alert("Erro ao excluir o usuário!");

        } finally {

            setProcessando(null);
        }
    }

    const handleAlterarStatusUsuario = async (
        usuario: Usuario
    ) => {

        if (
            usuario.id === null ||
            processando !== null
        ) {

            return;
        }

        try {

            setProcessando(usuario.id);

            await atualizarStatusUsuario(usuario);

            await carregarDados();

        } catch {

            alert("Erro ao alterar o status do usuário!");

        } finally {

            setProcessando(null);
        }
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-2xl font-bold text-purple-900">

                    Gestão de usuários

                </h1>

                <Link
                    href="/usuarios/novo"
                    className="bg-purple-900 hover:bg-purple-800 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                >

                    Novo usuário

                </Link>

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
                                    Nome
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    CPF
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    E-mail
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Empresa
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Status
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Ações
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-blue-900/10">

                            {usuarios.map((usuario) => (

                                <tr
                                    key={usuario.id}
                                    className="hover:bg-cyan-50"
                                >

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {usuario.id}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {usuario.nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {usuario.cpf}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {usuario.email}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {buscarNomeEmpresa(usuario.empresa_id)}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        <span className={`
                                            px-2 py-1 rounded-full text-xs font-semibold
                                            ${usuario.status === "ATIVO"
                                                ? "bg-green-100 text-green-800"
                                                : "bg-red-100 text-red-800"}
                                        `}>

                                            {usuario.status}

                                        </span>

                                    </td>

                                    <td className="px-6 py-4 text-sm font-medium text-slate-800">

                                        <div className="flex flex-col gap-2">

                                            <Link
                                                href={`/usuarios/${usuario.id}/editar`}
                                                className="text-purple-900 hover:underline"
                                            >

                                                Editar

                                            </Link>

                                            <button
                                                type="button"
                                                disabled={processando !== null}
                                                onClick={() =>
                                                    handleDeletarUsuario(usuario)
                                                }
                                                className="text-left font-medium transition-colors text-red-600 hover:text-red-800 disabled:opacity-50"
                                            >

                                                DELETAR

                                            </button>

                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={
                                                    usuario.status === "ATIVO"
                                                }
                                                aria-label={
                                                    usuario.status === "ATIVO"
                                                        ? "Bloquear usuário"
                                                        : "Desbloquear usuário"
                                                }
                                                disabled={
                                                    processando !== null ||
                                                    !["ATIVO", "BLOQUEADO"]
                                                        .includes(usuario.status)
                                                }
                                                onClick={() =>
                                                    handleAlterarStatusUsuario(usuario)
                                                }
                                                className={`
                                                    relative inline-flex h-6 w-11
                                                    items-center rounded-full
                                                    transition-colors duration-300
                                                    ease-in-out disabled:opacity-50
                                                    ${usuario.status === "ATIVO"
                                                        ? "bg-green-600"
                                                        : "bg-gray-300"}
                                                `}
                                            >

                                                <span className={`
                                                    inline-block h-4 w-4
                                                    transform rounded-full bg-white
                                                    transition-transform duration-300
                                                    ease-in-out
                                                    ${usuario.status === "ATIVO"
                                                        ? "translate-x-6"
                                                        : "translate-x-1"}
                                                `}/>

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {carregando && (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="px-6 py-12 text-center text-slate-900 italic"
                                    >

                                        Carregando dados...

                                    </td>

                                </tr>

                            )}

                            {erro && (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="px-6 py-12 text-center text-red-600"
                                    >

                                        Erro ao carregar usuários!

                                    </td>

                                </tr>

                            )}

                            {!carregando &&
                                !erro &&
                                usuarios.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={7}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            Nenhum usuário encontrado!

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
