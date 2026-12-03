
"use client"

import { Matricula, SituacaoAluno } from "@/app/types/matricula";
import { Turma } from "@/app/types/turma";

import { buscarMatriculasPorTurma } from "@/app/services/matriculaService";
import { buscarListaTurma } from "@/app/services/turmaService";
import { administrador } from "@/app/services/permissaoService";

import { RootState } from "@/app/redux/store";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function Matriculas() {

    const [matriculas, setMatriculas] =
        useState<Matricula[]>([]);

    const [turmas, setTurmas] =
        useState<Turma[]>([]);

    const [turmaId, setTurmaId] =
        useState<number | null>(null);

    const [carregandoTurmas, setCarregandoTurmas] =
        useState(true);

    const [carregandoMatriculas, setCarregandoMatriculas] =
        useState(false);

    const [erroTurmas, setErroTurmas] =
        useState(false);

    const [erroMatriculas, setErroMatriculas] =
        useState(false);

    const usuario = useSelector(

        (state: RootState) => state.auth.usuario
    );

    const podeGerenciar = administrador(usuario);

    useEffect(() => {

        let ativo = true;

        const carregarTurmas = async () => {

            try {

                const dados = await buscarListaTurma();

                if (ativo) {

                    setTurmas(dados);

                    setCarregandoMatriculas(
                        dados.length > 0
                    );

                    setTurmaId(dados[0]?.id ?? null);
                }

            } catch {

                if (ativo) {

                    setErroTurmas(true);
                }

            } finally {

                if (ativo) {

                    setCarregandoTurmas(false);
                }
            }
        }

        carregarTurmas();

        return () => {

            ativo = false;
        };

    }, []);

    useEffect(() => {

        if (turmaId === null) {

            return;
        }

        let ativo = true;

        const carregarMatriculas = async () => {

            try {

                setCarregandoMatriculas(true);

                setErroMatriculas(false);

                setMatriculas([]);

                const dados =
                    await buscarMatriculasPorTurma(turmaId);

                if (ativo) {

                    setMatriculas(dados);
                }

            } catch {

                if (ativo) {

                    setErroMatriculas(true);
                }

            } finally {

                if (ativo) {

                    setCarregandoMatriculas(false);
                }
            }
        }

        carregarMatriculas();

        return () => {

            ativo = false;
        };

    }, [turmaId]);

    const turmaSelecionada = turmas.find(

        turma => turma.id === turmaId
    );

    const handlerSelecionarTurma = (
        valor: string
    ) => {

        setMatriculas([]);

        setErroMatriculas(false);

        setCarregandoMatriculas(valor !== "");

        setTurmaId(

            valor === ""
                ? null
                : Number(valor)
        );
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

    const formatarMedia = (
        media: number | null
    ): string => {

        if (media === null) {

            return "—";
        }

        return media.toLocaleString("pt-BR", {

            minimumFractionDigits: 2,

            maximumFractionDigits: 2
        });
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-2xl font-bold text-purple-900">

                    {podeGerenciar
                        ? "Gestão de matrículas"
                        : "Matrículas das minhas turmas"}

                </h1>

                {podeGerenciar && (

                    <Link
                        href="/matriculas/novo"
                        className="bg-purple-900 hover:bg-purple-800 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                    >

                        Nova matrícula

                    </Link>

                )}

            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-blue-900/20 p-6 mb-6">

                <div className="flex flex-col gap-2 max-w-md">

                    <label className="text-sm font-medium text-purple-900">

                        Selecione a turma:

                    </label>

                    <select
                        value={turmaId ?? ""}
                        onChange={(e) =>
                            handlerSelecionarTurma(e.target.value)
                        }
                        disabled={carregandoTurmas || erroTurmas}
                        className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                    >

                        <option value="">

                            Selecione uma turma

                        </option>

                        {turmas.map((turma) => (

                            <option
                                key={turma.id}
                                value={turma.id ?? ""}
                            >

                                {turma.nome} — {turma.disciplina}

                            </option>

                        ))}

                    </select>

                    {carregandoTurmas && (

                        <p className="text-sm text-slate-500">

                            Carregando turmas...

                        </p>

                    )}

                    {erroTurmas && (

                        <p className="text-sm text-red-600">

                            Erro ao carregar as turmas.

                        </p>

                    )}

                    {turmaSelecionada && (

                        <div className="text-sm text-slate-700 mt-2 space-y-1">

                            <p>

                                Professor: {turmaSelecionada.professor_nome}

                            </p>

                            <p>

                                Disciplina: {turmaSelecionada.disciplina}

                            </p>

                            <p>

                                Status: {turmaSelecionada.status}

                            </p>

                        </div>

                    )}

                </div>

            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-blue-900/20 overflow-hidden">

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-cyan-100">

                            <tr>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Matrícula
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Aluno
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Turma
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Disciplina
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Média
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Situação
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-blue-900/10">

                            {matriculas.map((matricula) => (

                                <tr
                                    key={matricula.id}
                                    className="hover:bg-cyan-50"
                                >

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {matricula.id}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {matricula.aluno_nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {matricula.turma_nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {matricula.disciplina}

                                    </td>

                                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">

                                        {formatarMedia(matricula.media)}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        <span className={`
                                            px-2 py-1 rounded-full
                                            text-xs font-semibold
                                            ${classeSituacao(matricula.situacao)}
                                        `}>

                                            {matricula.situacao}

                                        </span>

                                    </td>

                                </tr>

                            ))}

                            {(carregandoTurmas ||
                                carregandoMatriculas) && (

                                    <tr>

                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            Carregando dados...

                                        </td>

                                    </tr>

                                )}

                            {(erroTurmas || erroMatriculas) && (

                                <tr>

                                    <td
                                        colSpan={6}
                                        className="px-6 py-12 text-center text-red-600"
                                    >

                                        Erro ao carregar matrículas!

                                    </td>

                                </tr>

                            )}

                            {!carregandoTurmas &&
                                !carregandoMatriculas &&
                                !erroTurmas &&
                                !erroMatriculas &&
                                matriculas.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            {turmaId === null
                                                ? "Selecione uma turma disponível!"
                                                : "Nenhum aluno matriculado nesta turma!"}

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
