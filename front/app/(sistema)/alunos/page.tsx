
"use client"

import {
    Aluno,
    StatusAluno
} from "@/app/types/aluno";

import {
    buscarListaAluno,
    atualizarStatusAluno,
    formatarDataAluno
} from "@/app/services/alunoService";

import { buscarListaEmpresa } from "@/app/services/empresaService";
import { administrador } from "@/app/services/permissaoService";

import { Empresa } from "@/app/types/empresa";
import { RootState } from "@/app/redux/store";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";

export default function Alunos() {

    const [alunos, setAlunos] =
        useState<Aluno[]>([]);

    const [empresas, setEmpresas] =
        useState<Empresa[]>([]);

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

    const carregarDados = useCallback(async () => {

        try {

            setCarregando(true);

            setErro(false);

            const dados = await buscarListaAluno();

            if (podeGerenciar) {

                const dadosEmpresas =
                    await buscarListaEmpresa();

                setEmpresas(dadosEmpresas);

            } else {

                setEmpresas([]);
            }

            setAlunos(dados);

        } catch {

            setAlunos([]);

            setErro(true);

        } finally {

            setCarregando(false);
        }

    }, [podeGerenciar]);

    useEffect(() => {

        carregarDados();

    }, [carregarDados]);

    const buscarNomeEmpresa = (
        empresaId: number | null | undefined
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

    const formatarCpf = (cpf: string) => {

        return cpf.replace(

            /^(\d{3})(\d{3})(\d{3})(\d{2})$/,

            "$1.$2.$3-$4"
        );
    }

    const classeStatus = (
        status: StatusAluno
    ): string => {

        switch (status) {

            case "ATIVO":

                return "bg-green-100 text-green-800";

            case "INATIVO":

                return "bg-red-100 text-red-800";

            case "TRANSFERIDO":

                return "bg-yellow-100 text-yellow-800";

            default:

                return "bg-slate-100 text-slate-800";
        }
    }

    const handleAlterarStatusAluno = async (

        aluno: Aluno,

        novoStatus: StatusAluno

    ) => {

        if (
            !podeGerenciar ||
            aluno.id === null ||
            processando !== null ||
            aluno.status === novoStatus ||
            !["ATIVO", "INATIVO", "TRANSFERIDO"]
                .includes(novoStatus)
        ) {

            return;
        }

        const confirmar = window.confirm(

            "Deseja alterar o status de " +

            aluno.nome +

            " para " +

            novoStatus +

            "?"
        );

        if (!confirmar) {

            return;
        }

        try {

            setProcessando(aluno.id);

            await atualizarStatusAluno(

                aluno.id,

                novoStatus
            );

            alert("Status do aluno atualizado com sucesso!");

            await carregarDados();

        } catch {

            alert("Erro ao alterar o status do aluno!");

        } finally {

            setProcessando(null);
        }
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-2xl font-bold text-purple-900">

                    {podeGerenciar
                        ? "Gestão de alunos"
                        : "Meus alunos"}

                </h1>

                {podeGerenciar && (

                    <Link
                        href="/alunos/novo"
                        className="bg-purple-900 hover:bg-purple-800 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                    >

                        Novo aluno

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
                                    CPF
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Nascimento
                                </th>

                                <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                    Data da matrícula
                                </th>

                                {podeGerenciar && (

                                    <th className="px-4 py-3 text-sm font-medium text-purple-900">
                                        Empresa
                                    </th>

                                )}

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

                            {alunos.map((aluno) => (

                                <tr
                                    key={aluno.id}
                                    className="hover:bg-cyan-50"
                                >

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {aluno.id}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {aluno.nome}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {formatarCpf(aluno.cpf)}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {formatarDataAluno(
                                            aluno.dataNascimento
                                        )}

                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        {formatarDataAluno(
                                            aluno.dataMatricula
                                        )}

                                    </td>

                                    {podeGerenciar && (

                                        <td className="px-4 py-3 text-sm text-slate-900">

                                            {buscarNomeEmpresa(
                                                aluno.empresa_id
                                            )}

                                        </td>

                                    )}

                                    <td className="px-4 py-3 text-sm text-slate-900">

                                        <span className={`
                                            px-2 py-1 rounded-full
                                            text-xs font-semibold
                                            ${classeStatus(aluno.status)}
                                        `}>

                                            {aluno.status}

                                        </span>

                                    </td>

                                    {podeGerenciar && (

                                        <td className="px-6 py-4 text-sm font-medium text-slate-800">

                                            <div className="flex flex-col gap-2">

                                                <Link
                                                    href={`/alunos/${aluno.id}/editar`}
                                                    className="text-purple-900 hover:underline"
                                                >

                                                    Editar

                                                </Link>

                                                <select
                                                    value={aluno.status}
                                                    aria-label={`Alterar status de ${aluno.nome}`}
                                                    disabled={
                                                        processando !== null
                                                    }
                                                    onChange={(e) =>

                                                        handleAlterarStatusAluno(

                                                            aluno,

                                                            e.target.value as StatusAluno
                                                        )
                                                    }
                                                    className="border border-cyan-200 rounded-lg px-2 py-1 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50"
                                                >

                                                    <option value="ATIVO">
                                                        Ativo
                                                    </option>

                                                    <option value="INATIVO">
                                                        Inativo
                                                    </option>

                                                    <option value="TRANSFERIDO">
                                                        Transferido
                                                    </option>

                                                </select>

                                            </div>

                                        </td>

                                    )}

                                </tr>

                            ))}

                            {carregando && (

                                <tr>

                                    <td
                                        colSpan={podeGerenciar ? 8 : 6}
                                        className="px-6 py-12 text-center text-slate-900 italic"
                                    >

                                        Carregando dados...

                                    </td>

                                </tr>

                            )}

                            {erro && (

                                <tr>

                                    <td
                                        colSpan={podeGerenciar ? 8 : 6}
                                        className="px-6 py-12 text-center text-red-600"
                                    >

                                        Erro ao carregar alunos!

                                    </td>

                                </tr>

                            )}

                            {!carregando &&
                                !erro &&
                                alunos.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={podeGerenciar ? 8 : 6}
                                            className="px-6 py-12 text-center text-slate-900 italic"
                                        >

                                            Nenhum aluno encontrado!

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
