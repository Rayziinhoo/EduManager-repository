
"use client"

import {
    Aluno,
    AlunoFormProps
} from "@/app/types/aluno";

import {
    atualizarAluno,
    salvarAluno,
    normalizarDataAluno
} from "@/app/services/alunoService";

import { buscarListaEmpresa } from "@/app/services/empresaService";
import { administradorGlobal } from "@/app/services/permissaoService";

import { Empresa } from "@/app/types/empresa";
import { RootState } from "@/app/redux/store";

import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState, FormEvent } from "react";
import { useSelector } from "react-redux";

export default function AlunoForm(
    { alunoExistente }: AlunoFormProps
) {

    const router = useRouter();

    const usuarioLogado = useSelector(
        (state: RootState) => state.auth.usuario
    );

    const podeSelecionarEmpresa =
        administradorGlobal(usuarioLogado);

    const [aluno, setAluno] = useState<Aluno>(

        alunoExistente

            ? new Aluno(

                alunoExistente.id,

                alunoExistente.nome,

                alunoExistente.cpf,

                normalizarDataAluno(
                    alunoExistente.dataNascimento
                ),

                normalizarDataAluno(
                    alunoExistente.dataMatricula
                ),

                alunoExistente.status,

                alunoExistente.empresa_id
            )

            : new Aluno(

                null,

                "",

                "",

                "",

                "",

                "ATIVO",

                usuarioLogado?.empresa_id ?? null
            )
    );

    const [empresas, setEmpresas] =
        useState<Empresa[]>([]);

    const [carregandoEmpresas, setCarregandoEmpresas] =
        useState(true);

    const [erroEmpresas, setErroEmpresas] =
        useState(false);

    const [salvando, setSalvando] =
        useState(false);

    useEffect(() => {

        let ativo = true;

        const carregarEmpresas = async () => {

            try {

                const dados = await buscarListaEmpresa();

                if (ativo) {

                    setEmpresas(dados);
                }

            } catch {

                if (ativo) {

                    setErroEmpresas(true);
                }

            } finally {

                if (ativo) {

                    setCarregandoEmpresas(false);
                }
            }
        }

        carregarEmpresas();

        return () => {

            ativo = false;
        };

    }, []);

    const handlerChange = (

        campo:
            | "nome"
            | "cpf"
            | "dataNascimento"
            | "dataMatricula"
            | "empresa_id",

        valor: string

    ) => {

        setAluno(

            valorAnterior =>

                new Aluno(

                    valorAnterior.id,

                    campo === "nome"
                        ? valor
                        : valorAnterior.nome,

                    campo === "cpf"
                        ? valor
                        : valorAnterior.cpf,

                    campo === "dataNascimento"
                        ? valor
                        : valorAnterior.dataNascimento,

                    campo === "dataMatricula"
                        ? valor
                        : valorAnterior.dataMatricula,

                    valorAnterior.status,

                    campo === "empresa_id"

                        ? valor === ""
                            ? null
                            : Number(valor)

                        : valorAnterior.empresa_id

                )
        );
    }

    const handlerSalvar = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (
            salvando ||
            carregandoEmpresas ||
            erroEmpresas
        ) {

            return;
        }

        const cpf = aluno.cpf.replace(/[.\s-]/g, "");

        if (
            !aluno.nome.trim() ||
            !aluno.dataNascimento ||
            !aluno.dataMatricula
        ) {

            alert("Preencha todos os campos obrigatórios!");

            return;
        }

        if (!/^[0-9]{11}$/.test(cpf)) {

            alert("Informe um CPF com 11 números!");

            return;
        }

        if (
            aluno.dataNascimento > aluno.dataMatricula
        ) {

            alert(
                "A data de matrícula não pode ser anterior à data de nascimento!"
            );

            return;
        }

        const hoje = new Date();

        const dataAtual =
            hoje.getFullYear() + "-" +
            String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
            String(hoje.getDate()).padStart(2, "0");

        if (aluno.dataNascimento > dataAtual) {

            alert("A data de nascimento não pode ser futura!");

            return;
        }

        if (
            alunoExistente &&
            alunoExistente.empresa_id === undefined
        ) {

            alert("Vínculo institucional não retornado pelo backend!");

            return;
        }

        const empresaId = alunoExistente

            ? alunoExistente.empresa_id

            : podeSelecionarEmpresa

                ? aluno.empresa_id

                : usuarioLogado?.empresa_id ?? null;

        const alunoSalvar = new Aluno(

            aluno.id,

            aluno.nome.trim(),

            cpf,

            aluno.dataNascimento,

            aluno.dataMatricula,

            aluno.status,

            empresaId
        );

        try {

            setSalvando(true);

            if (alunoExistente) {

                await atualizarAluno(alunoSalvar);

                alert("Aluno foi atualizado com sucesso!");

            } else {

                await salvarAluno(alunoSalvar);

                alert("Aluno foi salvo com sucesso!");
            }

            router.push("/alunos");

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 409) {

                    alert("Aluno já cadastrado ou conflito de dados!");

                } else if (error.response?.status === 403) {

                    alert("Usuário sem permissão para esta operação!");

                } else if (error.response?.status === 400) {

                    alert("Verifique o CPF e os dados informados!");

                } else if (error.response?.status === 404) {

                    alert("Aluno ou empresa não encontrada!");

                } else {

                    alert("Erro ao salvar o aluno!");
                }

            } else {

                alert("Erro ao salvar o aluno!");
            }

        } finally {

            setSalvando(false);
        }
    }

    return (

        <form
            onSubmit={handlerSalvar}
            className="flex flex-col gap-4 bg-white p-8 rounded-2xl shadow-lg border border-blue-900/20 max-w-md"
        >

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Nome completo:

                </label>

                <input
                    name="nome"
                    value={aluno.nome}
                    onChange={(e) =>
                        handlerChange("nome", e.target.value)
                    }
                    required
                    placeholder="Nome completo do aluno"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    CPF:

                </label>

                <input
                    name="cpf"
                    value={aluno.cpf}
                    onChange={(e) =>
                        handlerChange("cpf", e.target.value)
                    }
                    required
                    maxLength={14}
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Data de nascimento:

                </label>

                <input
                    type="date"
                    name="dataNascimento"
                    value={aluno.dataNascimento}
                    onChange={(e) =>
                        handlerChange(
                            "dataNascimento",
                            e.target.value
                        )
                    }
                    required
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Data da matrícula:

                </label>

                <input
                    type="date"
                    name="dataMatricula"
                    value={aluno.dataMatricula}
                    onChange={(e) =>
                        handlerChange(
                            "dataMatricula",
                            e.target.value
                        )
                    }
                    min={aluno.dataNascimento || undefined}
                    required
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Empresa:

                </label>

                <select
                    name="empresa_id"
                    value={aluno.empresa_id ?? ""}
                    onChange={(e) =>
                        handlerChange("empresa_id", e.target.value)
                    }
                    disabled={
                        !!alunoExistente ||
                        !podeSelecionarEmpresa ||
                        carregandoEmpresas ||
                        erroEmpresas
                    }
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 disabled:bg-slate-100"
                >

                    <option value="">

                        Sem vínculo institucional

                    </option>

                    {empresas.map((empresa) => (

                        <option
                            key={empresa.id}
                            value={empresa.id ?? ""}
                        >

                            {empresa.nomeFantasia}

                        </option>

                    ))}

                </select>

                {carregandoEmpresas && (

                    <p className="text-xs text-slate-500">

                        Carregando empresas...

                    </p>

                )}

                {erroEmpresas && (

                    <p className="text-xs text-red-600">

                        Erro ao carregar empresas.

                    </p>

                )}

                {alunoExistente && (

                    <p className="text-xs text-slate-500">

                        O vínculo institucional será preservado.

                    </p>

                )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Status:

                </label>

                <input
                    value={aluno.status}
                    readOnly
                    className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                />

            </div>

            <div className="flex items-center justify-end gap-4 mt-2">

                <Link
                    href="/alunos"
                    className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                >

                    Cancelar

                </Link>

                <button
                    type="submit"
                    disabled={
                        salvando ||
                        carregandoEmpresas ||
                        erroEmpresas
                    }
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    {salvando ? "Salvando..." : "Salvar"}

                </button>

            </div>

        </form>

    );
}
