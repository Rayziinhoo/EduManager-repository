
import { Empresa, EmpresaRequest } from "../types/empresa";
import api from "./api";

export async function buscarListaEmpresa(): Promise<Empresa[]> {

    const dados = await api.get<Empresa[]>("/empresas");

    return dados.data;
}

export async function consultaEmpresaPorId(
    id: number
): Promise<Empresa> {

    const dados = await api.get<Empresa>(
        "/empresas/" + id
    );

    return dados.data;
}

export async function salvarEmpresa(
    empresa: Empresa
): Promise<Empresa> {

    const empresaRequest: EmpresaRequest = {

        razaoSocial: empresa.razaoSocial,

        nomeFantasia: empresa.nomeFantasia,

        cnpj: empresa.cnpj

    };

    const dadosRetorno = await api.post<Empresa>(
        "/empresas/cadastro",
        empresaRequest
    );

    return dadosRetorno.data;
}

export async function atualizarEmpresa(
    empresa: Empresa
): Promise<Empresa> {

    const empresaRequest: EmpresaRequest = {

        razaoSocial: empresa.razaoSocial,

        nomeFantasia: empresa.nomeFantasia,

        cnpj: empresa.cnpj

    };

    const dadosRetorno = await api.put<Empresa>(
        "/empresas/" + empresa.id,
        empresaRequest
    );

    return dadosRetorno.data;
}
