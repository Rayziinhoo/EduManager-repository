
import { Usuario, UsuarioRequest } from "../types/usuario";
import api from "./api";

export async function buscarListaUsuario(): Promise<Usuario[]> {

    const dados = await api.get<Usuario[]>("/usuarios");

    return dados.data;
}

export async function deletarUsuario(
    id: number
): Promise<number> {

    const resultado = await api.delete(
        "/usuarios/" + id + "/excluir"
    );

    return resultado.status;
}

export async function atualizarStatusUsuario(
    usuario: Usuario
): Promise<void> {

    if (
        usuario.id === null ||
        !["ATIVO", "BLOQUEADO"].includes(usuario.status)
    ) {

        throw new Error("Usuário ou status inválido!");
    }

    const novoStatus = {

        status: usuario.status === "ATIVO"
            ? "BLOQUEADO"
            : "ATIVO"
    };

    await api.patch(
        "/usuarios/" + usuario.id + "/status",
        novoStatus
    );
}

export async function consultaUsuarioPorId(
    id: number
): Promise<Usuario> {

    const valorUsuarioBack = await api.get<Usuario>(
        "/usuarios/" + id
    );

    return valorUsuarioBack.data;
}

export async function atualizarUsuario(
    usuario: Usuario
): Promise<Usuario> {

    const usuarioRequest: UsuarioRequest = {

        nome: usuario.nome,

        email: usuario.email,

        senha: usuario.senha ?? "",

        cpf: usuario.cpf,

        empresa_id: usuario.empresa_id ?? null
    };

    const dadosRetorno = await api.put<Usuario>(
        "/usuarios/" + usuario.id,
        usuarioRequest
    );

    return dadosRetorno.data;
}

export async function salvarUsuario(
    usuario: Usuario
): Promise<Usuario> {

    const usuarioRequest: UsuarioRequest = {

        nome: usuario.nome,

        email: usuario.email,

        senha: usuario.senha,

        cpf: usuario.cpf,

        empresa_id: usuario.empresa_id ?? null
    };

    const dadosRetorno = await api.post<Usuario>(
        "/usuarios/cadastro",
        usuarioRequest
    );

    return dadosRetorno.data;
}

export async function buscarUsuarioLogado(): Promise<Usuario> {

    const dados = await api.get<Usuario>(
        "/usuarios/buscarusuariologado"
    );

    return dados.data;
}
