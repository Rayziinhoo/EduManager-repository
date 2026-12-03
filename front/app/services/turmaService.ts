
import {
    Turma,
    TurmaRequest
} from "../types/turma";

import api from "./api";

export async function buscarListaTurma(): Promise<Turma[]> {

    const dados = await api.get<Turma[]>("/turmas");

    return dados.data;
}

export async function consultaTurmaPorId(
    id: number
): Promise<Turma> {

    const dados = await api.get<Turma>(
        "/turmas/" + id
    );

    return dados.data;
}

function prepararTurmaRequest(
    turma: Turma
): TurmaRequest {

    if (
        turma.professor_id === null ||
        !Number.isInteger(turma.professor_id) ||
        turma.professor_id <= 0
    ) {

        throw new Error("Selecione um professor!");
    }

    return {

        nome: turma.nome,

        ano: turma.ano,

        periodo: turma.periodo,

        turno: turma.turno,

        disciplina: turma.disciplina,

        professor_id: turma.professor_id
    };
}

export async function salvarTurma(
    turma: Turma
): Promise<Turma> {

    const turmaRequest =
        prepararTurmaRequest(turma);

    const dadosRetorno = await api.post<Turma>(

        "/turmas/cadastro",

        turmaRequest
    );

    return dadosRetorno.data;
}

export async function atualizarTurma(
    turma: Turma
): Promise<Turma> {

    if (turma.id === null) {

        throw new Error("Turma inválida!");
    }

    const turmaRequest =
        prepararTurmaRequest(turma);

    const dadosRetorno = await api.put<Turma>(

        "/turmas/" + turma.id,

        turmaRequest
    );

    return dadosRetorno.data;
}

export async function atualizarStatusTurma(
    turma: Turma
): Promise<void> {

    if (
        turma.id === null ||
        !["ABERTA", "FECHADA"].includes(turma.status)
    ) {

        throw new Error("Turma ou status inválido!");
    }

    const novoStatus = {

        status: turma.status === "ABERTA"

            ? "FECHADA"

            : "ABERTA"
    };

    await api.patch(

        "/turmas/" + turma.id + "/status",

        novoStatus
    );
}
