
"use client"

import { Turma } from "@/app/types/turma";

import {
    buscarListaTurma,
    atualizarStatusTurma
} from "@/app/services/turmaService";

import { administrador } from "@/app/services/permissaoService";
import { RootState } from "@/app/redux/store";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";

export default function Turmas() {

    const [turmas, setTurmas] =
        useState<Turma[]>([]);

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState(false);

    const [processando, setProcessando] =
        useState<number | null>(null);

    const usuario = useSelector(
        (state: RootState) => state.auth.usuario
    );

    const podeGerenciar = administrador(usuario);

    useEffect(() => {

        carregarDados();

    }, []);

    const carregarDados = async () => {

        try {

            setCarregando(true);

            setErro(false);

            const dados = await buscarListaTurma();

            setTurmas(dados);

        } catch {

            setErro(true);

        } finally {

            setCarregando(false);
        }
    }

    const handleAlterarStatusTurma = async (
        turma: Turma
    ) => {

        if (
            !podeGerenciar ||
            turma.id === null ||
            processando !== null
        ) {

            return;
        }

        const acao = turma.status === "ABERTA"

            ? "fechar"

            : "reabrir";

        const confirmar = window.confirm(

            "Deseja realmente " +
            acao +
            " a turma " +
            turma.nome +
            "?"
        );

        if (!confirmar) {

            return;
        }

        try {

            setProcessando(turma.id);

            await atualizarStatusTurma(turma);

            alert("Status da turma atualizado com sucesso!");

            await carregarDados();

        } catch {

            alert("Erro ao alterar o status da turma!");

        } finally {

            setProcessando(null);
        }
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-2xl font-bold text-purple-900">

                    {podeGerenciar
                        ? "Gestão de turmas"
                        : "Minhas turmas"}

                </h1>

                {podeGerenciar && (

                    <Link
                        href="/turmas/novo"
                        className="bg-purple-900 hover:bg-purple-800 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                    >

                        Nova turma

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
                                    Nome
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Ano
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Período
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Turno
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Disciplina
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Professor
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Status
                                </th>

                                {podeGerenciar && (

                                    <th className="px-4 py-3 text-sm font-medium text-purple-900">

                                        Ações

                                    </th>

                                )}

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-blue-900/10">

                            {turmas.map((turma) => (

                                <tr
                                    key={turma.id}
                                    className="hover:bg-cyan-50"
                                >

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.id}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.ano}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.periodo}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.turno}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.disciplina}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {turma.professor_nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        <span className={`
                                            px-2 py-1 rounded-full
                                            text-xs font-semibold
                                            ${turma.status === "ABERTA"
                                                ? "bg-green-100 text-green-800"
                                                : "bg-red-100 text-red-800"}
                                        `}>

                                            {turma.status}

                                        </span>

                                    </td>

                                    {podeGerenciar && (

                                        <td className="px-6 py-4 text-sm font-medium text-slate-800">

                                            <div className="flex flex-col gap-2">

                                                <Link
                                                    href={`/turmas/${turma.id}/editar`}
                                                    className="text-purple-900 hover:underline"
                                                >

                                                    Editar

                                                </Link>

                                                <button
                                                    type="button"
                                                    role="switch"
                                                    aria-checked={
                                                        turma.status === "ABERTA"
                                                    }
                                                    aria-label={
                                                        turma.status === "ABERTA"
                                                            ? "Fechar turma"
                                                            : "Reabrir turma"
                                                    }
                                                    disabled={
                                                        processando !== null
                                                    }
                                                    onClick={() =>
                                                        handleAlterarStatusTurma(turma)
                                                    }
                                                    className={`
                                                        relative inline-flex h-6 w-11
                                                        items-center rounded-full
                                                        transition-colors duration-300
                                                        ease-in-out disabled:opacity-50
                                                        ${turma.status === "ABERTA"
                                                            ? "bg-green-600"
                                                            : "bg-gray-300"}
                                                    `}
                                                >

                                                    <span className={`
                                                        inline-block h-4 w-4
                                                        transform rounded-full bg-white
                                                        transition-transform duration-300
                                                        ease-in-out
                                                        ${turma.status === "ABERTA"
                                                            ? "translate-x-6"
                                                            : "translate-x-1"}
                                                    `}/>

                                                </button>

                                                <span className="text-xs text-slate-500">

                                                    {turma.status === "ABERTA"
                                                        ? "Fechar turma"
                                                        : "Reabrir turma"}

                                                </span>

                                            </div>

                                        </td>

                                    )}

                                </tr>

                            ))}

                            {carregando && (

                                <tr>

                                    <td
                                        colSpan={podeGerenciar ? 9 : 8}
                                        className="px-6 py-12 text-center text-slate-900 italic"
                                    >

                                        Carregando dados...

                                    </td>

                                </tr>

                            )}

                            {erro && (

                                <tr>

                                    <td
                                        colSpan={podeGerenciar ? 9 : 8}
                                        className="px-6 py-12 text-center text-red-600"
                                    >

                                        Erro ao carregar turmas!

                                    </td>

                                </tr>

                            )}

                            {!carregando &&
                                !erro &&
                                turmas.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={podeGerenciar ? 9 : 8}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            Nenhuma turma encontrada!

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
