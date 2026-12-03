
import {
    Nota,
    NotaRequest,
    AtualizarNotaRequest
} from "../types/nota";

import api from "./api";

export async function buscarListaNota(): Promise<Nota[]> {

    const dados = await api.get<Nota[]>("/notas");

    return dados.data;
}

export async function consultaNotaPorId(
    id: number
): Promise<Nota> {

    const dados = await api.get<Nota>(
        "/notas/" + id
    );

    return dados.data;
}

function prepararAtualizacaoNota(
    nota: Nota
): AtualizarNotaRequest {

    if (
        !Number.isFinite(nota.valor) ||
        nota.valor < 0 ||
        nota.valor > 10
    ) {

        throw new Error(
            "A nota deve estar entre 0 e 10!"
        );
    }

    if (nota.tipoAvaliacao === "INVALIDA") {

        throw new Error(
            "Uma avaliação inválida não pode ser salva!"
        );
    }

    if (
        !["PROVA", "TRABALHO", "RECUPERACAO"]
            .includes(nota.tipoAvaliacao)
    ) {

        throw new Error("Tipo de avaliação inválido!");
    }

    if (!nota.dataAvaliacao) {

        throw new Error("Informe a data da avaliação!");
    }

    return {

        valor: nota.valor,

        tipoAvaliacao: nota.tipoAvaliacao,

        dataAvaliacao: nota.dataAvaliacao
    };
}

export async function salvarNota(
    nota: Nota
): Promise<Nota> {

    if (
        nota.matricula_id === null ||
        !Number.isInteger(nota.matricula_id) ||
        nota.matricula_id <= 0
    ) {

        throw new Error("Selecione uma matrícula!");
    }

    const notaRequest: NotaRequest = {

        matricula_id: nota.matricula_id,

        ...prepararAtualizacaoNota(nota)
    };

    const dadosRetorno = await api.post<Nota>(

        "/notas",

        notaRequest
    );

    return dadosRetorno.data;
}

export async function atualizarNota(
    nota: Nota
): Promise<Nota> {

    if (nota.id === null) {

        throw new Error("Nota inválida!");
    }

    const notaRequest =
        prepararAtualizacaoNota(nota);

    const dadosRetorno = await api.put<Nota>(

        "/notas/" + nota.id,

        notaRequest
    );

    return dadosRetorno.data;
}

export async function invalidarNota(
    id: number
): Promise<void> {

    await api.delete(

        "/notas/" + id + "/excluir"
    );
}
