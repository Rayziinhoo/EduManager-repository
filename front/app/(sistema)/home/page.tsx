
"use client"

import { Dashboard } from "@/app/types/dashboard";
import { RootState } from "@/app/redux/store";

import { buscarDashboard } from "@/app/services/dashboardService";

import {
    identificarPerfil,
    nomePerfil,
    administrador,
    administradorGlobal,
    professor
} from "@/app/services/permissaoService";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";

interface CardIndicadorProps {

    titulo: string;

    valor: number | string;

    descricao?: string;

    cor?: string;
}

function CardIndicador({

    titulo,

    valor,

    descricao,

    cor = "text-purple-900"

}: CardIndicadorProps) {

    return (

        <div className="bg-white rounded-2xl shadow-sm border border-blue-900/20 p-5">

            <p className="text-sm font-medium text-slate-600">

                {titulo}

            </p>

            <p className={`text-3xl font-bold mt-3 ${cor}`}>

                {valor}

            </p>

            {descricao && (

                <p className="text-xs text-slate-500 mt-2">

                    {descricao}

                </p>

            )}

        </div>

    );
}

export default function Home() {

    const usuario = useSelector(

        (state: RootState) => state.auth.usuario
    );

    const perfil = identificarPerfil(usuario);

    const usuarioId = usuario?.id;

    const [dashboard, setDashboard] =
        useState<Dashboard | null>(null);

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState(false);

    const [atualizacao, setAtualizacao] =
        useState(0);

    useEffect(() => {

        if (!perfil) {

            return;
        }

        let ativo = true;

        const carregarDados = async () => {

            try {

                setCarregando(true);

                setErro(false);

                setDashboard(null);

                const dados = await buscarDashboard(perfil);

                if (ativo) {

                    setDashboard(dados);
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

    }, [perfil, usuarioId, atualizacao]);

    const formatarPercentual = (
        valor: number
    ): string => {

        return valor.toLocaleString("pt-BR", {

            minimumFractionDigits: 1,

            maximumFractionDigits: 1

        }) + "%";
    }

    const calcularPercentual = (

        quantidade: number,

        total: number

    ): number => {

        return total > 0

            ? (quantidade / total) * 100

            : 0;
    }

    if (!perfil) {

        return null;
    }

    if (carregando) {

        return (

            <div className="bg-cyan-50 p-8">

                <p className="text-purple-900 font-semibold">

                    Carregando Dashboard...

                </p>

            </div>

        );
    }

    if (erro || !dashboard) {

        return (

            <div className="bg-cyan-50 p-8">

                <div className="bg-white rounded-2xl border border-blue-900/20 p-6">

                    <p className="text-red-600 font-medium">

                        Erro ao carregar o Dashboard!

                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setAtualizacao(anterior => anterior + 1)
                        }
                        className="mt-4 px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg"
                    >

                        Tentar novamente

                    </button>

                </div>

            </div>

        );
    }

    const podeGerenciar = administrador(usuario);

    const ehProfessor = professor(usuario);

    const ehAdminGlobal = administradorGlobal(usuario);

    const indicadoresAcademicos = [

        {

            titulo: "Aprovados",

            quantidade: dashboard.aprovados,

            cor: "bg-green-600",

            corTexto: "text-green-700"
        },

        {

            titulo: "Reprovados",

            quantidade: dashboard.reprovados,

            cor: "bg-red-600",

            corTexto: "text-red-700"
        },

        {

            titulo: "Pendentes",

            quantidade: dashboard.pendentes,

            cor: "bg-yellow-500",

            corTexto: "text-yellow-700"
        },

        {

            titulo: "Recuperação",

            quantidade: dashboard.recuperacao,

            cor: "bg-orange-500",

            corTexto: "text-orange-700"
        }
    ];

    const percentualAprovados = calcularPercentual(

        dashboard.aprovados,

        dashboard.matriculas
    );

    const percentualReprovados = calcularPercentual(

        dashboard.reprovados,

        dashboard.matriculas
    );

    const percentualPendentes = calcularPercentual(

        dashboard.pendentes,

        dashboard.matriculas
    );

    const limiteAprovados =
        percentualAprovados;

    const limiteReprovados =
        limiteAprovados + percentualReprovados;

    const limitePendentes =
        limiteReprovados + percentualPendentes;

    const graficoDesempenho =

        dashboard.matriculas > 0

            ? `conic-gradient(
                #16a34a 0% ${limiteAprovados}%,
                #dc2626 ${limiteAprovados}% ${limiteReprovados}%,
                #eab308 ${limiteReprovados}% ${limitePendentes}%,
                #f97316 ${limitePendentes}% 100%
            )`

            : "#e2e8f0";

    const atalhos = [

        ...(podeGerenciar

            ? [

                {

                    titulo: ehAdminGlobal
                        ? "Empresas"
                        : "Minha empresa",

                    descricao: "Consultar instituições",

                    href: "/empresas"
                },

                {

                    titulo: "Usuários",

                    descricao: "Gerenciar professores",

                    href: "/usuarios"
                }

            ]

            : []
        ),

        {

            titulo: ehProfessor
                ? "Minhas turmas"
                : "Turmas",

            descricao: "Consultar turmas cadastradas",

            href: "/turmas"
        },

        {

            titulo: ehProfessor
                ? "Meus alunos"
                : "Alunos",

            descricao: "Consultar alunos",

            href: "/alunos"
        },

        {

            titulo: "Matrículas",

            descricao: "Acompanhar desempenho acadêmico",

            href: "/matriculas"
        },

        ...(podeGerenciar

            ? [

                {

                    titulo: "Nova matrícula",

                    descricao: "Vincular aluno a uma turma",

                    href: "/matriculas/novo"
                }

            ]

            : []
        ),

        ...(ehProfessor

            ? [

                {

                    titulo: "Lançar nota",

                    descricao: "Registrar uma nova avaliação",

                    href: "/notas/novo"
                },

                {

                    titulo: "Minhas avaliações",

                    descricao: "Consultar e editar avaliações",

                    href: "/notas"
                }

            ]

            : []
        )
    ];

    return (

        <div className="bg-cyan-50 p-4 md:p-8 space-y-8">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold text-purple-900">

                        Dashboard

                    </h1>

                    <p className="text-slate-700 mt-2">

                        Bem-vindo, {usuario?.nome}!

                    </p>

                    <p className="text-sm text-slate-500 mt-1">

                        {nomePerfil(usuario)}

                    </p>

                </div>

                <button
                    type="button"
                    onClick={() =>
                        setAtualizacao(anterior => anterior + 1)
                    }
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors"
                >

                    Atualizar dados

                </button>

            </div>

            <section className="space-y-4">

                <h2 className="text-xl font-bold text-purple-900">

                    Visão geral

                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    {ehAdminGlobal && (

                        <CardIndicador
                            titulo="Empresas"
                            valor={dashboard.empresas}
                            descricao="Instituições cadastradas"
                        />

                    )}

                    {podeGerenciar && (

                        <CardIndicador
                            titulo="Professores"
                            valor={dashboard.professores}
                            descricao={
                                dashboard.professoresAtivos +
                                " professores ativos"
                            }
                        />

                    )}

                    <CardIndicador
                        titulo={
                            ehProfessor
                                ? "Minhas turmas"
                                : "Total de turmas"
                        }
                        valor={dashboard.turmas}
                    />

                    <CardIndicador
                        titulo="Turmas abertas"
                        valor={dashboard.turmasAbertas}
                        cor="text-green-700"
                    />

                    <CardIndicador
                        titulo="Turmas fechadas"
                        valor={dashboard.turmasFechadas}
                        cor="text-red-700"
                    />

                    <CardIndicador
                        titulo={
                            ehProfessor
                                ? "Meus alunos"
                                : "Total de alunos"
                        }
                        valor={dashboard.alunos}
                        descricao={
                            dashboard.alunosAtivos +
                            " alunos ativos"
                        }
                    />

                    <CardIndicador
                        titulo="Matrículas"
                        valor={dashboard.matriculas}
                        descricao="Vínculos entre alunos e turmas"
                    />

                    {ehProfessor && (

                        <>

                            <CardIndicador
                                titulo="Avaliações válidas"
                                valor={dashboard.avaliacoesValidas}
                                cor="text-green-700"
                            />

                            <CardIndicador
                                titulo="Avaliações invalidadas"
                                valor={dashboard.avaliacoesInvalidadas}
                                cor="text-slate-600"
                            />

                        </>

                    )}

                </div>

            </section>

            <section className="space-y-4">

                <h2 className="text-xl font-bold text-purple-900">

                    Desempenho acadêmico

                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    {indicadoresAcademicos.map((item) => (

                        <CardIndicador
                            key={item.titulo}
                            titulo={item.titulo}
                            valor={item.quantidade}
                            cor={item.corTexto}
                            descricao={
                                formatarPercentual(

                                    calcularPercentual(
                                        item.quantidade,
                                        dashboard.matriculas
                                    )

                                ) + " das matrículas"
                            }
                        />

                    ))}

                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-blue-900/20 p-6">

                    <h3 className="text-lg font-bold text-purple-900 mb-6">

                        Distribuição do desempenho

                    </h3>

                    <div className="flex flex-col lg:flex-row items-center gap-8">

                        <div
                            className="w-52 h-52 rounded-full flex items-center justify-center shrink-0"
                            style={{
                                background: graficoDesempenho
                            }}
                            role="img"
                            aria-label={
                                "Taxa de aprovação: " +
                                formatarPercentual(
                                    dashboard.taxaAprovacao
                                )
                            }
                        >

                            <div className="w-40 h-40 rounded-full bg-white flex flex-col items-center justify-center">

                                <span className="text-3xl font-bold text-purple-900">

                                    {dashboard.matriculas > 0

                                        ? formatarPercentual(
                                            dashboard.taxaAprovacao
                                        )

                                        : "—"}

                                </span>

                                <span className="text-xs text-slate-500">

                                    Taxa de aprovação

                                </span>

                            </div>

                        </div>

                        <div className="w-full flex-1 space-y-5">

                            {indicadoresAcademicos.map((item) => (

                                <div
                                    key={item.titulo}
                                    className="space-y-2"
                                >

                                    <div className="flex justify-between items-center">

                                        <span className="text-sm font-medium text-slate-700">

                                            {item.titulo}

                                        </span>

                                        <span className={`text-sm font-semibold ${item.corTexto}`}>

                                            {item.quantidade}

                                        </span>

                                    </div>

                                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">

                                        <div
                                            className={`h-full rounded-full ${item.cor}`}
                                            style={{
                                                width: calcularPercentual(
                                                    item.quantidade,
                                                    dashboard.matriculas
                                                ) + "%"
                                            }}
                                        />

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                    {dashboard.matriculas === 0 && (

                        <p className="text-sm text-slate-500 mt-6 text-center">

                            Nenhuma matrícula disponível para análise.

                        </p>

                    )}

                    <p className="text-xs text-slate-500 mt-6">

                        Os indicadores representam a situação
                        acadêmica atual das matrículas.

                    </p>

                </div>

            </section>

            <section className="space-y-4">

                <div className="flex items-center justify-between">

                    <h2 className="text-xl font-bold text-purple-900">

                        Desempenho por turma

                    </h2>

                    <Link
                        href="/matriculas"
                        className="text-sm text-purple-900 font-semibold hover:underline"
                    >

                        Ver matrículas

                    </Link>

                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-blue-900/20 overflow-hidden">

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-cyan-100">

                                <tr>

                                    {[
                                        "Turma",
                                        "Disciplina",
                                        "Professor",
                                        "Status",
                                        "Matrículas",
                                        "Aprovados",
                                        "Reprovados",
                                        "Pendentes",
                                        "Recuperação",
                                        "Aprovação"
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

                                {dashboard.resumoTurmas.map((turma) => (

                                    <tr
                                        key={turma.id}
                                        className="hover:bg-cyan-50"
                                    >

                                        <td className="px-4 py-3 text-sm font-medium text-slate-900">

                                            {turma.nome}

                                        </td>

                                        <td className="px-4 py-3 text-sm text-slate-900">

                                            {turma.disciplina}

                                        </td>

                                        <td className="px-4 py-3 text-sm text-slate-900">

                                            {turma.professor}

                                        </td>

                                        <td className="px-4 py-3 text-sm">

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

                                        <td className="px-4 py-3 text-sm text-slate-900">

                                            {turma.matriculas}

                                        </td>

                                        <td className="px-4 py-3 text-sm font-semibold text-green-700">

                                            {turma.aprovados}

                                        </td>

                                        <td className="px-4 py-3 text-sm font-semibold text-red-700">

                                            {turma.reprovados}

                                        </td>

                                        <td className="px-4 py-3 text-sm font-semibold text-yellow-700">

                                            {turma.pendentes}

                                        </td>

                                        <td className="px-4 py-3 text-sm font-semibold text-orange-700">

                                            {turma.recuperacao}

                                        </td>

                                        <td className="px-4 py-3 text-sm font-semibold text-purple-900">

                                            {turma.matriculas > 0

                                                ? formatarPercentual(
                                                    turma.taxaAprovacao
                                                )

                                                : "—"}

                                        </td>

                                    </tr>

                                ))}

                                {dashboard.resumoTurmas.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={10}
                                            className="px-6 py-12 text-center text-slate-500 italic"
                                        >

                                            Nenhuma turma encontrada!

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </section>

            <section className="space-y-4">

                <h2 className="text-xl font-bold text-purple-900">

                    Acesso rápido

                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

                    {atalhos.map((atalho) => (

                        <Link
                            key={atalho.href}
                            href={atalho.href}
                            className="bg-white rounded-2xl shadow-sm border border-blue-900/20 p-5 hover:border-purple-900 hover:shadow-md transition-all"
                        >

                            <h3 className="font-semibold text-purple-900">

                                {atalho.titulo}

                            </h3>

                            <p className="text-sm text-slate-500 mt-2">

                                {atalho.descricao}

                            </p>

                            <span className="inline-block text-sm font-medium text-purple-900 mt-4">

                                Acessar →

                            </span>

                        </Link>

                    ))}

                </div>

            </section>

        </div>

    );
}
