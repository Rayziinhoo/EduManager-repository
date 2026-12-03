
"use client"

import {
    Nota,
    NotaFormProps,
    TipoAvaliacaoValida
} from "@/app/types/nota";

import { Turma } from "@/app/types/turma";
import { Aluno } from "@/app/types/aluno";
import { Matricula } from "@/app/types/matricula";

import {
    salvarNota,
    atualizarNota
} from "@/app/services/notaService";

import { buscarListaTurma } from "@/app/services/turmaService";
import { buscarMatriculasPorTurma } from "@/app/services/matriculaService";

import {
    buscarListaAluno,
    normalizarDataAluno
} from "@/app/services/alunoService";

import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState, FormEvent } from "react";

export default function NotaForm(
    { notaExistente }: NotaFormProps
) {

    const router = useRouter();

    const editando = !!notaExistente;

    const [nota, setNota] = useState<Nota>(

        notaExistente

            ? new Nota(

                notaExistente.id,
                notaExistente.matricula_id,
                notaExistente.aluno_id,
                notaExistente.aluno_nome,
                notaExistente.turma_id,
                notaExistente.turma_nome,
                notaExistente.valor,
                notaExistente.tipoAvaliacao,
                normalizarDataAluno(
                    notaExistente.dataAvaliacao
                ),
                notaExistente.media,
                notaExistente.situacao
            )

            : new Nota(

                null,
                null,
                null,
                "",
                null,
                "",
                0,
                "PROVA",
                "",
                null,
                "PENDENTE"
            )
    );

    const [valorDigitado, setValorDigitado] =
        useState(notaExistente?.valor.toString() ?? "");

    const [turmas, setTurmas] =
        useState<Turma[]>([]);

    const [alunos, setAlunos] =
        useState<Aluno[]>([]);

    const [matriculas, setMatriculas] =
        useState<Matricula[]>([]);

    const [carregando, setCarregando] =
        useState(!editando);

    const [carregandoMatriculas, setCarregandoMatriculas] =
        useState(false);

    const [erro, setErro] =
        useState(false);

    const [erroMatriculas, setErroMatriculas] =
        useState(false);

    const [salvando, setSalvando] =
        useState(false);

    useEffect(() => {

        if (editando) {

            return;
        }

        let ativo = true;

        const carregarDados = async () => {

            try {

                const [dadosTurmas, dadosAlunos] =
                    await Promise.all([

                        buscarListaTurma(),

                        buscarListaAluno()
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

    }, [editando]);

    useEffect(() => {

        if (editando || nota.turma_id === null) {

            return;
        }

        let ativo = true;

        const turmaId = nota.turma_id;

        const carregarMatriculas = async () => {

            try {

                setCarregandoMatriculas(true);

                setErroMatriculas(false);

                const dados =
                    await buscarMatriculasPorTurma(turmaId);

                if (ativo) {

                    setMatriculas(dados);
                }

            } catch {

                if (ativo) {

                    setMatriculas([]);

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

    }, [nota.turma_id, editando]);

    const matriculasDisponiveis =
        matriculas.filter(

            matricula =>

                matricula.turma_id === nota.turma_id &&

                alunos.some(

                    aluno =>
                        aluno.id === matricula.aluno_id
                )
        );

    const handlerSelecionarTurma = (
        valor: string
    ) => {

        const turma = turmas.find(

            item => item.id === Number(valor)
        );

        setMatriculas([]);

        setErroMatriculas(false);

        setCarregandoMatriculas(!!turma);

        setNota(

            valorAnterior =>

                new Nota(

                    valorAnterior.id,

                    null,

                    null,

                    "",

                    turma?.id ?? null,

                    turma?.nome ?? "",

                    valorAnterior.valor,

                    valorAnterior.tipoAvaliacao,

                    valorAnterior.dataAvaliacao,

                    null,

                    "PENDENTE"
                )
        );
    }

    const handlerSelecionarMatricula = (
        valor: string
    ) => {

        const matricula = matriculasDisponiveis.find(

            item => item.id === Number(valor)
        );

        setNota(

            valorAnterior =>

                new Nota(

                    valorAnterior.id,

                    matricula?.id ?? null,

                    matricula?.aluno_id ?? null,

                    matricula?.aluno_nome ?? "",

                    valorAnterior.turma_id,

                    valorAnterior.turma_nome,

                    valorAnterior.valor,

                    valorAnterior.tipoAvaliacao,

                    valorAnterior.dataAvaliacao,

                    matricula?.media ?? null,

                    matricula?.situacao ?? "PENDENTE"
                )
        );
    }

    const handlerChange = (

        campo: "valor" | "dataAvaliacao" | "tipoAvaliacao",

        valor: string

    ) => {

        if (campo === "valor") {

            setValorDigitado(valor);
        }

        setNota(

            valorAnterior =>

                new Nota(

                    valorAnterior.id,

                    valorAnterior.matricula_id,

                    valorAnterior.aluno_id,

                    valorAnterior.aluno_nome,

                    valorAnterior.turma_id,

                    valorAnterior.turma_nome,

                    campo === "valor"
                        ? Number(valor)
                        : valorAnterior.valor,

                    campo === "tipoAvaliacao"
                        ? valor as TipoAvaliacaoValida
                        : valorAnterior.tipoAvaliacao,

                    campo === "dataAvaliacao"
                        ? valor
                        : valorAnterior.dataAvaliacao,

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
            carregandoMatriculas ||
            erro ||
            erroMatriculas
        ) {

            return;
        }

        if (
            valorDigitado.trim() === "" ||
            !Number.isFinite(nota.valor) ||
            nota.valor < 0 ||
            nota.valor > 10
        ) {

            alert("Informe uma nota entre 0 e 10!");

            return;
        }

        if (!nota.dataAvaliacao) {

            alert("Informe a data da avaliação!");

            return;
        }

        if (
            nota.tipoAvaliacao === "INVALIDA" ||
            notaExistente?.tipoAvaliacao === "INVALIDA"
        ) {

            alert("Não é possível editar uma avaliação inválida!");

            return;
        }

        if (
            nota.matricula_id === null ||
            nota.turma_id === null
        ) {

            alert("Selecione uma turma e um aluno!");

            return;
        }

        if (
            !editando &&
            !matriculasDisponiveis.some(
                item => item.id === nota.matricula_id
            )
        ) {

            alert("Matrícula indisponível!");

            return;
        }

        try {

            setSalvando(true);

            if (editando) {

                await atualizarNota(nota);

                alert("Nota foi atualizada com sucesso!");

            } else {

                await salvarNota(nota);

                alert("Nota foi salva com sucesso!");
            }

            router.push("/notas");

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 403) {

                    alert("Usuário sem permissão para esta operação!");

                } else if (error.response?.status === 404) {

                    alert("Nota ou matrícula não encontrada!");

                } else if (error.response?.status === 409) {

                    alert(
                        "Conflito ao salvar. Verifique a situação da turma, do aluno e da avaliação!"
                    );

                } else if (error.response?.status === 400) {

                    alert("Verifique os dados da avaliação!");

                } else {

                    alert("Erro ao salvar a nota!");
                }

            } else {

                alert("Erro ao salvar a nota!");
            }

        } finally {

            setSalvando(false);
        }
    }

    const formatarMedia = (
        media: number | null
    ): string => {

        return media === null

            ? "Sem avaliações"

            : media.toFixed(2).replace(".", ",");
    }

    return (

        <form
            onSubmit={handlerSalvar}
            className="flex flex-col gap-4 bg-white p-8 rounded-2xl shadow-lg border border-blue-900/20 max-w-md"
        >

            {carregando && (

                <p className="text-sm text-slate-500">

                    Carregando turmas e alunos...

                </p>

            )}

            {erro && (

                <p className="text-sm text-red-600">

                    Erro ao carregar os dados.

                </p>

            )}

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Turma:

                </label>

                {editando ? (

                    <input
                        value={nota.turma_nome}
                        readOnly
                        className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                    />

                ) : (

                    <select
                        name="turma_id"
                        value={nota.turma_id ?? ""}
                        onChange={(e) =>
                            handlerSelecionarTurma(e.target.value)
                        }
                        required
                        disabled={
                            carregando ||
                            erro ||
                            salvando
                        }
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

                )}

                {!editando &&
                    !carregando &&
                    !erro &&
                    turmas.length === 0 && (

                        <p className="text-xs text-red-600">

                            Nenhuma turma aberta disponível.

                        </p>

                    )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Aluno:

                </label>

                {editando ? (

                    <input
                        value={nota.aluno_nome}
                        readOnly
                        className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                    />

                ) : (

                    <select
                        name="matricula_id"
                        value={nota.matricula_id ?? ""}
                        onChange={(e) =>
                            handlerSelecionarMatricula(e.target.value)
                        }
                        required
                        disabled={
                            nota.turma_id === null ||
                            carregando ||
                            carregandoMatriculas ||
                            erro ||
                            erroMatriculas ||
                            salvando
                        }
                        className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 disabled:bg-slate-100"
                    >

                        <option value="">

                            Selecione o aluno

                        </option>

                        {matriculasDisponiveis.map(
                            (matricula) => (

                                <option
                                    key={matricula.id}
                                    value={matricula.id ?? ""}
                                >

                                    {matricula.aluno_nome}
                                    {" — Matrícula " + matricula.id}

                                </option>

                            )
                        )}

                    </select>

                )}

                {carregandoMatriculas && (

                    <p className="text-xs text-slate-500">

                        Carregando matrículas...

                    </p>

                )}

                {erroMatriculas && (

                    <p className="text-xs text-red-600">

                        Erro ao carregar matrículas.

                    </p>

                )}

                {!editando &&
                    nota.turma_id !== null &&
                    !carregandoMatriculas &&
                    !erroMatriculas &&
                    matriculasDisponiveis.length === 0 && (

                        <p className="text-xs text-red-600">

                            Nenhum aluno ativo matriculado nesta turma.

                        </p>

                    )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Tipo de avaliação:

                </label>

                <select
                    name="tipoAvaliacao"
                    value={nota.tipoAvaliacao}
                    onChange={(e) =>
                        handlerChange(
                            "tipoAvaliacao",
                            e.target.value
                        )
                    }
                    required
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                >

                    <option value="PROVA">
                        Prova
                    </option>

                    <option value="TRABALHO">
                        Trabalho
                    </option>

                    <option value="RECUPERACAO">
                        Recuperação
                    </option>

                </select>

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Valor da nota:

                </label>

                <input
                    type="number"
                    name="valor"
                    value={valorDigitado}
                    onChange={(e) =>
                        handlerChange("valor", e.target.value)
                    }
                    min={0}
                    max={10}
                    step="0.01"
                    required
                    placeholder="Ex: 8.50"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Data da avaliação:

                </label>

                <input
                    type="date"
                    name="dataAvaliacao"
                    value={nota.dataAvaliacao}
                    onChange={(e) =>
                        handlerChange(
                            "dataAvaliacao",
                            e.target.value
                        )
                    }
                    required
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            {nota.matricula_id !== null && (

                <div className="bg-cyan-50 rounded-lg border border-cyan-200 p-4 space-y-2">

                    <p className="text-sm font-medium text-purple-900">

                        Desempenho atual do aluno

                    </p>

                    <p className="text-sm text-slate-700">

                        Média: {formatarMedia(nota.media)}

                    </p>

                    <p className="text-sm text-slate-700">

                        Situação: {nota.situacao}

                    </p>

                    <p className="text-xs text-slate-500">

                        A média e a situação serão recalculadas
                        automaticamente após salvar a avaliação.

                    </p>

                </div>

            )}

            <div className="flex items-center justify-end gap-4 mt-2">

                <Link
                    href="/notas"
                    className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                >

                    Cancelar

                </Link>

                <button
                    type="submit"
                    disabled={
                        salvando ||
                        carregando ||
                        carregandoMatriculas ||
                        erro ||
                        erroMatriculas ||
                        nota.matricula_id === null ||
                        notaExistente?.tipoAvaliacao === "INVALIDA"
                    }
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    {salvando ? "Salvando..." : "Salvar"}

                </button>

            </div>

        </form>

    );
}
