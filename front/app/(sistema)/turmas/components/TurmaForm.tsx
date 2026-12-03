
"use client"

import {
    Turma,
    TurmaFormProps
} from "@/app/types/turma";

import { Usuario } from "@/app/types/usuario";

import {
    atualizarTurma,
    salvarTurma
} from "@/app/services/turmaService";

import { buscarListaUsuario } from "@/app/services/usuarioService";

import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState, FormEvent } from "react";

export default function TurmaForm(
    { turmaExistente }: TurmaFormProps
) {

    const router = useRouter();

    const [turma, setTurma] = useState<Turma>(

        turmaExistente ||

        new Turma(
            null,
            "",
            new Date().getFullYear(),
            "",
            "",
            "",
            "ABERTA",
            null,
            ""
        )
    );

    const [professores, setProfessores] =
        useState<Usuario[]>([]);

    const [carregandoProfessores, setCarregandoProfessores] =
        useState(true);

    const [erroProfessores, setErroProfessores] =
        useState(false);

    const [salvando, setSalvando] =
        useState(false);

    useEffect(() => {

        let ativo = true;

        const carregarProfessores = async () => {

            try {

                const dados = await buscarListaUsuario();

                const professoresDisponiveis = dados.filter(

                    usuario =>
                        usuario.role === "ROLE_USER" &&
                        usuario.status === "ATIVO"
                );

                const professorOriginal = dados.find(

                    usuario =>
                        usuario.id === turmaExistente?.professor_id
                );

                const professoresFiltrados = turmaExistente

                    ? professoresDisponiveis.filter(

                        usuario =>
                            usuario.id === turmaExistente.professor_id ||
                            (
                                professorOriginal !== undefined &&
                                professorOriginal.empresa_id !== undefined &&
                                usuario.empresa_id === professorOriginal.empresa_id
                            )
                    )

                    : professoresDisponiveis;

                if (ativo) {

                    setProfessores(professoresFiltrados);
                }

            } catch {

                if (ativo) {

                    setErroProfessores(true);
                }

            } finally {

                if (ativo) {

                    setCarregandoProfessores(false);
                }
            }
        }

        carregarProfessores();

        return () => {

            ativo = false;
        };

    }, [turmaExistente]);

    const handlerChange = (

        campo:
            | "nome"
            | "ano"
            | "periodo"
            | "turno"
            | "disciplina"
            | "professor_id",

        valor: string

    ) => {

        const professorSelecionado =
            professores.find(

                professor =>
                    professor.id === Number(valor)
            );

        setTurma(

            valorAnterior =>

                new Turma(

                    valorAnterior.id,

                    campo === "nome"
                        ? valor
                        : valorAnterior.nome,

                    campo === "ano"
                        ? Number(valor)
                        : valorAnterior.ano,

                    campo === "periodo"
                        ? valor
                        : valorAnterior.periodo,

                    campo === "turno"
                        ? valor
                        : valorAnterior.turno,

                    campo === "disciplina"
                        ? valor
                        : valorAnterior.disciplina,

                    valorAnterior.status,

                    campo === "professor_id"

                        ? valor === ""
                            ? null
                            : Number(valor)

                        : valorAnterior.professor_id,

                    campo === "professor_id"
                        ? professorSelecionado?.nome ?? ""
                        : valorAnterior.professor_nome

                )
        );
    }

    const handlerSalvar = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (
            salvando ||
            carregandoProfessores ||
            erroProfessores
        ) {

            return;
        }

        if (
            !turma.nome.trim() ||
            !turma.periodo.trim() ||
            !turma.turno.trim() ||
            !turma.disciplina.trim()
        ) {

            alert("Preencha todos os campos!");

            return;
        }

        if (
            !Number.isInteger(turma.ano) ||
            turma.ano <= 0
        ) {

            alert("Informe um ano válido!");

            return;
        }

        if (
            turma.professor_id === null ||
            !professores.some(
                professor =>
                    professor.id === turma.professor_id
            )
        ) {

            alert("Selecione um professor ativo!");

            return;
        }

        const turmaSalvar = new Turma(

            turma.id,

            turma.nome.trim(),

            turma.ano,

            turma.periodo.trim(),

            turma.turno,

            turma.disciplina.trim(),

            turma.status,

            turma.professor_id,

            turma.professor_nome
        );

        try {

            setSalvando(true);

            if (turmaExistente) {

                await atualizarTurma(turmaSalvar);

                alert("Turma foi atualizada com sucesso!");

            } else {

                await salvarTurma(turmaSalvar);

                alert("Turma foi salva com sucesso!");
            }

            router.push("/turmas");

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 409) {

                    alert(
                        "Conflito ao salvar a turma. Verifique os vínculos e matrículas existentes!"
                    );

                } else if (error.response?.status === 403) {

                    alert("Usuário sem permissão para esta operação!");

                } else if (error.response?.status === 400) {

                    alert("Verifique os dados e o professor informado!");

                } else if (error.response?.status === 404) {

                    alert("Turma ou professor não encontrado!");

                } else {

                    alert("Erro ao salvar a turma!");
                }

            } else {

                alert("Erro ao salvar a turma!");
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

                    Nome da turma:

                </label>

                <input
                    name="nome"
                    value={turma.nome}
                    onChange={(e) =>
                        handlerChange("nome", e.target.value)
                    }
                    required
                    placeholder="Ex: 1º Ano A"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Ano:

                </label>

                <input
                    type="number"
                    name="ano"
                    value={turma.ano || ""}
                    onChange={(e) =>
                        handlerChange("ano", e.target.value)
                    }
                    required
                    min={1}
                    step={1}
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Período:

                </label>

                <input
                    name="periodo"
                    value={turma.periodo}
                    onChange={(e) =>
                        handlerChange("periodo", e.target.value)
                    }
                    required
                    placeholder="Ex: Ensino Fundamental"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Turno:

                </label>

                <select
                    name="turno"
                    value={turma.turno}
                    onChange={(e) =>
                        handlerChange("turno", e.target.value)
                    }
                    required
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                >

                    <option value="">
                        Selecione o turno
                    </option>

                    <option value="MATUTINO">
                        Matutino
                    </option>

                    <option value="VESPERTINO">
                        Vespertino
                    </option>

                    <option value="NOTURNO">
                        Noturno
                    </option>

                </select>

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Disciplina:

                </label>

                <input
                    name="disciplina"
                    value={turma.disciplina}
                    onChange={(e) =>
                        handlerChange("disciplina", e.target.value)
                    }
                    required
                    placeholder="Ex: Matemática"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Professor responsável:

                </label>

                <select
                    name="professor_id"
                    value={turma.professor_id ?? ""}
                    onChange={(e) =>
                        handlerChange("professor_id", e.target.value)
                    }
                    required
                    disabled={
                        carregandoProfessores ||
                        erroProfessores
                    }
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 disabled:bg-slate-100"
                >

                    <option value="">

                        Selecione o professor

                    </option>

                    {turma.professor_id !== null &&
                        !professores.some(
                            professor =>
                                professor.id === turma.professor_id
                        ) && (

                            <option
                                value={turma.professor_id}
                                disabled
                            >

                                {turma.professor_nome} — Indisponível

                            </option>

                        )}

                    {professores.map((professor) => (

                        <option
                            key={professor.id}
                            value={professor.id ?? ""}
                        >

                            {professor.nome}

                            {professor.empresa_id
                                ? " — Empresa " + professor.empresa_id
                                : " — Sem vínculo"}

                        </option>

                    ))}

                </select>

                {carregandoProfessores && (

                    <p className="text-xs text-slate-500">

                        Carregando professores...

                    </p>

                )}

                {erroProfessores && (

                    <p className="text-xs text-red-600">

                        Erro ao carregar professores.

                    </p>

                )}

                {!carregandoProfessores &&
                    !erroProfessores &&
                    professores.length === 0 && (

                        <p className="text-xs text-red-600">

                            Nenhum professor ativo disponível.

                        </p>

                    )}

                {turmaExistente && (

                    <p className="text-xs text-slate-500">

                        A alteração de professor depende das
                        matrículas existentes e do vínculo institucional.

                    </p>

                )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Status:

                </label>

                <input
                    value={turma.status}
                    readOnly
                    className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                />

            </div>

            <div className="flex items-center justify-end gap-4 mt-2">

                <Link
                    href="/turmas"
                    className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                >

                    Cancelar

                </Link>

                <button
                    type="submit"
                    disabled={
                        salvando ||
                        carregandoProfessores ||
                        erroProfessores ||
                        professores.length === 0
                    }
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    {salvando ? "Salvando..." : "Salvar"}

                </button>

            </div>

        </form>

    );
}
