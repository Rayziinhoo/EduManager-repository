
"use client"

import { Matricula } from "@/app/types/matricula";
import { Turma } from "@/app/types/turma";
import { Aluno } from "@/app/types/aluno";
import { Usuario } from "@/app/types/usuario";

import { salvarMatricula } from "@/app/services/matriculaService";
import { buscarListaTurma } from "@/app/services/turmaService";
import { buscarListaAluno } from "@/app/services/alunoService";
import { buscarListaUsuario } from "@/app/services/usuarioService";

import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState, FormEvent } from "react";

export default function MatriculaForm() {

    const router = useRouter();

    const [matricula, setMatricula] =
        useState<Matricula>(

            new Matricula(
                null,
                null,
                "",
                null,
                "",
                "",
                null,
                "PENDENTE"
            )
        );

    const [turmas, setTurmas] =
        useState<Turma[]>([]);

    const [alunos, setAlunos] =
        useState<Aluno[]>([]);

    const [professores, setProfessores] =
        useState<Usuario[]>([]);

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState(false);

    const [salvando, setSalvando] =
        useState(false);

    useEffect(() => {

        let ativo = true;

        const carregarDados = async () => {

            try {

                const [
                    dadosTurmas,
                    dadosAlunos,
                    dadosProfessores
                ] = await Promise.all([

                    buscarListaTurma(),

                    buscarListaAluno(),

                    buscarListaUsuario()

                ]);

                if (ativo) {

                    setTurmas(

                        dadosTurmas.filter(
                            turma => turma.status === "ABERTA"
                        )
                    );

                    setAlunos(

                        dadosAlunos.filter(
                            aluno => aluno.status === "ATIVO"
                        )
                    );

                    setProfessores(

                        dadosProfessores.filter(
                            usuario => usuario.role === "ROLE_USER"
                        )
                    );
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

    const turmaSelecionada = turmas.find(

        turma => turma.id === matricula.turma_id
    );

    const professorResponsavel = professores.find(

        professor =>
            professor.id === turmaSelecionada?.professor_id
    );

    const alunosDisponiveis = alunos.filter(

        aluno =>

            professorResponsavel !== undefined &&

            professorResponsavel.empresa_id !== undefined &&

            aluno.empresa_id !== undefined &&

            aluno.empresa_id === professorResponsavel.empresa_id
    );

    const handlerSelecionarTurma = (
        valor: string
    ) => {

        const turma = turmas.find(

            item => item.id === Number(valor)
        );

        setMatricula(

            new Matricula(

                null,

                null,

                "",

                turma?.id ?? null,

                turma?.nome ?? "",

                turma?.disciplina ?? "",

                null,

                "PENDENTE"
            )
        );
    }

    const handlerSelecionarAluno = (
        valor: string
    ) => {

        const aluno = alunosDisponiveis.find(

            item => item.id === Number(valor)
        );

        setMatricula(

            valorAnterior =>

                new Matricula(

                    valorAnterior.id,

                    aluno?.id ?? null,

                    aluno?.nome ?? "",

                    valorAnterior.turma_id,

                    valorAnterior.turma_nome,

                    valorAnterior.disciplina,

                    valorAnterior.media,

                    valorAnterior.situacao
                )
        );
    }

    const handlerSalvar = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (
            salvando ||
            carregando ||
            erro
        ) {

            return;
        }

        if (
            matricula.turma_id === null ||
            matricula.aluno_id === null
        ) {

            alert("Selecione uma turma e um aluno!");

            return;
        }

        if (
            !turmaSelecionada ||
            !alunosDisponiveis.some(
                aluno => aluno.id === matricula.aluno_id
            )
        ) {

            alert("Aluno ou turma indisponível para matrícula!");

            return;
        }

        try {

            setSalvando(true);

            await salvarMatricula(matricula);

            alert("Matrícula realizada com sucesso!");

            router.push("/matriculas");

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 409) {

                    alert("Matrícula já existente ou conflito de dados!");

                } else if (error.response?.status === 403) {

                    alert("Usuário sem permissão para realizar esta matrícula!");

                } else if (error.response?.status === 404) {

                    alert("Aluno ou turma não encontrado!");

                } else if (error.response?.status === 400) {

                    alert("Verifique o status e o vínculo institucional!");

                } else {

                    alert("Erro ao realizar a matrícula!");
                }

            } else {

                alert("Erro ao realizar a matrícula!");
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

            {carregando && (

                <p className="text-sm text-slate-500">

                    Carregando dados...

                </p>

            )}

            {erro && (

                <p className="text-sm text-red-600">

                    Erro ao carregar os dados da matrícula.

                </p>

            )}

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Turma:

                </label>

                <select
                    name="turma_id"
                    value={matricula.turma_id ?? ""}
                    onChange={(e) =>
                        handlerSelecionarTurma(e.target.value)
                    }
                    required
                    disabled={carregando || erro || salvando}
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 disabled:bg-slate-100"
                >

                    <option value="">

                        Selecione a turma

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

                {!carregando &&
                    !erro &&
                    turmas.length === 0 && (

                        <p className="text-xs text-red-600">

                            Nenhuma turma aberta disponível.

                        </p>

                    )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Professor responsável:

                </label>

                <input
                    value={turmaSelecionada?.professor_nome ?? ""}
                    readOnly
                    className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Disciplina:

                </label>

                <input
                    value={matricula.disciplina}
                    readOnly
                    className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Aluno:

                </label>

                <select
                    name="aluno_id"
                    value={matricula.aluno_id ?? ""}
                    onChange={(e) =>
                        handlerSelecionarAluno(e.target.value)
                    }
                    required
                    disabled={
                        matricula.turma_id === null ||
                        carregando ||
                        erro ||
                        salvando
                    }
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 disabled:bg-slate-100"
                >

                    <option value="">

                        Selecione o aluno

                    </option>

                    {alunosDisponiveis.map((aluno) => (

                        <option
                            key={aluno.id}
                            value={aluno.id ?? ""}
                        >

                            {aluno.nome} — {aluno.cpf}

                        </option>

                    ))}

                </select>

                {turmaSelecionada &&
                    alunosDisponiveis.length === 0 && (

                        <p className="text-xs text-red-600">

                            Nenhum aluno elegível para esta turma.

                        </p>

                    )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Situação acadêmica:

                </label>

                <input
                    value="PENDENTE"
                    readOnly
                    className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                />

            </div>

            <div className="flex items-center justify-end gap-4 mt-2">

                <Link
                    href="/matriculas"
                    className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                >

                    Cancelar

                </Link>

                <button
                    type="submit"
                    disabled={
                        salvando ||
                        carregando ||
                        erro ||
                        matricula.turma_id === null ||
                        matricula.aluno_id === null
                    }
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    {salvando ? "Salvando..." : "Salvar"}

                </button>

            </div>

        </form>

    );
}
