
import {
    Matricula,
    MatriculaRequest
} from "../types/matricula";

import api from "./api";

export async function buscarMatriculasPorTurma(
    turmaId: number
): Promise<Matricula[]> {

    const dados = await api.get<Matricula[]>(

        "/matriculas-turmas/turma/" + turmaId

    );

    return dados.data;
}

export async function salvarMatricula(
    matricula: Matricula
): Promise<Matricula> {

    if (
        matricula.aluno_id === null ||
        matricula.turma_id === null ||
        !Number.isInteger(matricula.aluno_id) ||
        !Number.isInteger(matricula.turma_id) ||
        matricula.aluno_id <= 0 ||
        matricula.turma_id <= 0
    ) {

        throw new Error("Selecione o aluno e a turma!");
    }

    const matriculaRequest: MatriculaRequest = {

        aluno_id: matricula.aluno_id,

        turma_id: matricula.turma_id

    };

    const dadosRetorno = await api.post<Matricula>(

        "/matriculas-turmas",

        matriculaRequest

    );

    return dadosRetorno.data;
}
