import { Endereco } from "../types/endereco";

import api from "./api";

export async function consultarCep(
    cep: string
): Promise<Endereco> {

    const dados = await api.get<Endereco>(

        "/endereco/" + encodeURIComponent(cep)

    );

    return dados.data;
}