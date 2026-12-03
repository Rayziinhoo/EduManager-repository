
"use client"

import { Nota } from "@/app/types/nota";

import {
    buscarListaNota,
    invalidarNota
} from "@/app/services/notaService";


import { useDispatch, useSelector } from "react-redux";

import {
    RootState,
    AppDispath
} from "@/app/redux/store";

import {
    alterarFiltroTurma,
    alterarFiltroAluno,
    alterarFiltroAvaliacao,
    limparFiltros
} from "@/app/redux/slices/notaSlice";


import { formatarDataAluno } from "@/app/services/alunoService";
import { SituacaoAluno } from "@/app/types/matricula";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";

export default function Notas() {

    const [notas, setNotas] =
        useState<Nota[]>([]);

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState(false);

    const [processando, setProcessando] =
        useState<number | null>(null);



    const dispatch = useDispatch<AppDispath>();

    const {
        filtroTurma,
        filtroAvaliacao,
        filtroAluno
    } = useSelector(

        (state: RootState) => state.nota

    );


    const carregarDados = useCallback(async () => {

        try {

            setCarregando(true);

            setErro(false);

            const dados = await buscarListaNota();

            setNotas(dados);

        } catch {

            setNotas([]);

            setErro(true);

        } finally {

            setCarregando(false);
        }

    }, []);

    useEffect(() => {

        carregarDados();

    }, [carregarDados]);

    const turmasDisponiveis = Array.from(

        new Map(

            notas.map(

                nota => [

                    nota.turma_id,

                    nota.turma_nome

                ] as const
            )

        ).entries()
    );

    const notasFiltradas = notas.filter(

        nota => {

            const correspondeTurma =

                filtroTurma === "" ||

                String(nota.turma_id) === filtroTurma;

            const correspondeAvaliacao =

                filtroAvaliacao === "" ||

                nota.tipoAvaliacao === filtroAvaliacao;

            const correspondeAluno =

                nota.aluno_nome
                    .toLocaleLowerCase()
                    .includes(
                        filtroAluno.trim()
                            .toLocaleLowerCase()
                    );

            return correspondeTurma &&
                correspondeAvaliacao &&
                correspondeAluno;
        }
    );

    const formatarValor = (
        valor: number | null
    ): string => {

        if (valor === null) {

            return "—";
        }

        return valor.toLocaleString("pt-BR", {

            minimumFractionDigits: 2,

            maximumFractionDigits: 2
        });
    }

    const classeSituacao = (
        situacao: SituacaoAluno
    ): string => {

        switch (situacao) {

            case "APROVADO":

                return "bg-green-100 text-green-800";

            case "REPROVADO":

                return "bg-red-100 text-red-800";

            case "RECUPERACAO":

                return "bg-orange-100 text-orange-800";

            case "PENDENTE":

                return "bg-yellow-100 text-yellow-800";

            default:

                return "bg-slate-100 text-slate-800";
        }
    }

    const handleInvalidarNota = async (
        nota: Nota
    ) => {

        if (
            nota.id === null ||
            nota.tipoAvaliacao === "INVALIDA" ||
            processando !== null
        ) {

            return;
        }

        const confirmar = window.confirm(

            "Deseja realmente invalidar a avaliação de " +

            nota.aluno_nome +

            "? A média será recalculada automaticamente."
        );

        if (!confirmar) {

            return;
        }

        try {

            setProcessando(nota.id);

            await invalidarNota(nota.id);

            alert("Avaliação invalidada com sucesso!");

            await carregarDados();

        } catch {

            alert(
                "Erro ao invalidar a avaliação. Verifique o status da turma e do aluno!"
            );

        } finally {

            setProcessando(null);
        }
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-2xl font-bold text-purple-900">

                    Gestão de notas

                </h1>

                <Link
                    href="/notas/novo"
                    className="bg-purple-900 hover:bg-purple-800 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                >

                    Nova nota

                </Link>

            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-blue-900/20 p-6 mb-6">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">


                    <div className="flex justify-end mt-4">

                        <button
                            type="button"
                            onClick={() =>
                                dispatch(limparFiltros())
                            }
                            className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold text-sm rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                        >

                            Limpar filtros

                        </button>

                    </div>


                    <div className="flex flex-col gap-1">

                        <label className="text-sm font-medium text-purple-900">

                            Turma:

                        </label>

                        <select
                            value={filtroTurma}
                            
                            onChange={(e) =>

                                dispatch(

                                    alterarFiltroTurma(e.target.value)

                                )
                            }

                            className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        >

                            <option value="">

                                Todas as turmas

                            </option>

                            {turmasDisponiveis.map(
                                ([id, nome]) => (

                                    <option
                                        key={id}
                                        value={id ?? ""}
                                    >

                                        {nome}

                                    </option>

                                )
                            )}

                        </select>

                    </div>

                    <div className="flex flex-col gap-1">

                        <label className="text-sm font-medium text-purple-900">

                            Tipo de avaliação:

                        </label>

                        <select
                            value={filtroAvaliacao}
                            onChange={(e) =>

                                dispatch(

                                    alterarFiltroAvaliacao(e.target.value)

                                )
                            }
                            className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        >

                            <option value="">
                                Todas
                            </option>

                            <option value="PROVA">
                                Prova
                            </option>

                            <option value="TRABALHO">
                                Trabalho
                            </option>

                            <option value="RECUPERACAO">
                                Recuperação
                            </option>

                            <option value="INVALIDA">
                                Invalidada
                            </option>

                        </select>

                    </div>

                    <div className="flex flex-col gap-1">

                        <label className="text-sm font-medium text-purple-900">

                            Buscar aluno:

                        </label>

                        <input
                            type="search"
                            value={filtroAluno}
                            onChange={(e) =>
                                dispatch(

                                    alterarFiltroAluno(e.target.value)

                                )
                            }
                            placeholder="Nome do aluno"
                            className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        />

                    </div>

                </div>

            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-blue-900/20 overflow-hidden">

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-cyan-100">

                            <tr>

                                {[
                                    "Código",
                                    "Aluno",
                                    "Turma",
                                    "Avaliação",
                                    "Nota",
                                    "Data",
                                    "Média atual",
                                    "Situação",
                                    "Ações"
                                ].map((coluna) => (

                                    <th
                                        key={coluna}
                                        className="px-4 py-3 text-sm font-medium text-purple-900"
                                    >

                                        {coluna}

                                    </th>

                                ))}

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-blue-900/10">

                            {notasFiltradas.map((nota) => (

                                <tr
                                    key={nota.id}
                                    className={
                                        nota.tipoAvaliacao === "INVALIDA"

                                            ? "bg-slate-100"

                                            : "hover:bg-cyan-50"
                                    }
                                >

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {nota.id}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {nota.aluno_nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {nota.turma_nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm">

                                        <span className={`
                                            px-2 py-1 rounded-full
                                            text-xs font-semibold
                                            ${nota.tipoAvaliacao === "INVALIDA"
                                                ? "bg-slate-200 text-slate-600"
                                                : "bg-cyan-100 text-purple-900"}
                                        `}>

                                            {nota.tipoAvaliacao}

                                        </span>

                                    </td>

                                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">

                                        <span className={
                                            nota.tipoAvaliacao === "INVALIDA"

                                                ? "line-through text-slate-400"

                                                : ""
                                        }>

                                            {formatarValor(nota.valor)}

                                        </span>

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {formatarDataAluno(
                                            nota.dataAvaliacao
                                        )}

                                    </td>

                                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">

                                        {formatarValor(nota.media)}

                                    </td>

                                    <td className="px-4 py-3 text-sm">

                                        <span className={`
                                            px-2 py-1 rounded-full
                                            text-xs font-semibold
                                            ${classeSituacao(nota.situacao)}
                                        `}>

                                            {nota.situacao}

                                        </span>

                                    </td>

                                    <td className="px-6 py-4 text-sm font-medium">

                                        {nota.tipoAvaliacao !== "INVALIDA" ? (

                                            <div className="flex flex-col gap-2">

                                                <Link
                                                    href={`/notas/${nota.id}/editar`}
                                                    className="text-purple-900 hover:underline"
                                                >

                                                    Editar

                                                </Link>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        processando !== null
                                                    }
                                                    onClick={() =>
                                                        handleInvalidarNota(nota)
                                                    }
                                                    className="text-left text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                                                >

                                                    INVALIDAR

                                                </button>

                                            </div>

                                        ) : (

                                            <span className="text-xs text-slate-500">

                                                Avaliação invalidada

                                            </span>

                                        )}

                                    </td>

                                </tr>

                            ))}

                            {carregando && (

                                <tr>

                                    <td
                                        colSpan={9}
                                        className="px-6 py-12 text-center text-slate-900 italic"
                                    >

                                        Carregando dados...

                                    </td>

                                </tr>

                            )}

                            {erro && (

                                <tr>

                                    <td
                                        colSpan={9}
                                        className="px-6 py-12 text-center text-red-600"
                                    >

                                        Erro ao carregar notas!

                                    </td>

                                </tr>

                            )}

                            {!carregando &&
                                !erro &&
                                notasFiltradas.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={9}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            Nenhuma avaliação encontrada!

                                        </td>

                                    </tr>

                                )}

                        </tbody>

                    </table>

                </div>

            </div>

            <p className="mt-4 text-xs text-slate-500">

                A média e a situação representam o desempenho
                atual do aluno na turma.
                Avaliações invalidadas não participam do cálculo.

            </p>

        </div>

    );
}
