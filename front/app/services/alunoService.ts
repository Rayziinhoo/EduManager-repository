
import {
    Aluno,
    AlunoRequest,
    StatusAluno
} from "../types/aluno";

import api from "./api";

export async function buscarListaAluno(): Promise<Aluno[]> {

    const dados = await api.get<Aluno[]>("/alunos");

    return dados.data;
}

export async function consultaAlunoPorId(
    id: number
): Promise<Aluno> {

    const dados = await api.get<Aluno>(
        "/alunos/" + id
    );

    return dados.data;
}

function prepararAlunoRequest(
    aluno: Aluno
): AlunoRequest {

    return {

        nome: aluno.nome,

        cpf: aluno.cpf,

        dataNascimento: aluno.dataNascimento,

        dataMatricula: aluno.dataMatricula,

        empresa_id: aluno.empresa_id
    };
}

export async function salvarAluno(
    aluno: Aluno
): Promise<Aluno> {

    const alunoRequest =
        prepararAlunoRequest(aluno);

    const dadosRetorno = await api.post<Aluno>(

        "/alunos/cadastro",

        alunoRequest
    );

    return dadosRetorno.data;
}

export async function atualizarAluno(
    aluno: Aluno
): Promise<Aluno> {

    if (aluno.id === null) {

        throw new Error("Aluno inválido!");
    }

    const alunoRequest =
        prepararAlunoRequest(aluno);

    const dadosRetorno = await api.put<Aluno>(

        "/alunos/" + aluno.id,

        alunoRequest
    );

    return dadosRetorno.data;
}

export async function atualizarStatusAluno(

    id: number,

    status: StatusAluno

): Promise<void> {

    await api.patch(

        "/alunos/" + id + "/status",

        { status }
    );
}

export function normalizarDataAluno(
    valor: string | number | null | undefined
): string {

    if (typeof valor === "string") {

        return valor.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? "";
    }

    if (typeof valor === "number") {

        const data = new Date(valor);

        if (!Number.isNaN(data.getTime())) {

            return data.toISOString().slice(0, 10);
        }
    }

    return "";
}

export function formatarDataAluno(
    valor: string | number | null | undefined
): string {

    const data = normalizarDataAluno(valor);

    if (!data) {

        return "Não informada";
    }

    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;
}
