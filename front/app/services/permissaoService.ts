
import { Usuario } from "../types/usuario";

export type PerfilUsuario =
    | "ADMIN_GLOBAL"
    | "ADMIN_INSTITUCIONAL"
    | "PROFESSOR";

export function identificarPerfil(
    usuario: Usuario | null
): PerfilUsuario | null {

    if (!usuario) {

        return null;
    }

    const empresaValida =
        typeof usuario.empresa_id === "number" &&
        Number.isInteger(usuario.empresa_id) &&
        usuario.empresa_id > 0;

    if (usuario.role === "ROLE_ADMIN") {

        if (usuario.empresa_id === null) {

            return "ADMIN_GLOBAL";
        }

        if (empresaValida) {

            return "ADMIN_INSTITUCIONAL";
        }
    }

    if (
        usuario.role === "ROLE_USER" &&
        (usuario.empresa_id === null || empresaValida)
    ) {

        return "PROFESSOR";
    }

    return null;
}

export function administradorGlobal(
    usuario: Usuario | null
): boolean {

    return identificarPerfil(usuario) === "ADMIN_GLOBAL";
}

export function administradorInstitucional(
    usuario: Usuario | null
): boolean {

    return identificarPerfil(usuario) === "ADMIN_INSTITUCIONAL";
}

export function administrador(
    usuario: Usuario | null
): boolean {

    return administradorGlobal(usuario) ||
        administradorInstitucional(usuario);
}

export function professor(
    usuario: Usuario | null
): boolean {

    return identificarPerfil(usuario) === "PROFESSOR";
}

export function nomePerfil(
    usuario: Usuario | null
): string {

    switch (identificarPerfil(usuario)) {

        case "ADMIN_GLOBAL":

            return "Administrador Global";

        case "ADMIN_INSTITUCIONAL":

            return "Administrador Institucional";

        case "PROFESSOR":

            return "Professor";

        default:

            return "Perfil não identificado";
    }
}

export function podeAcessarRota(
    usuario: Usuario | null,
    pathname: string
): boolean {

    const perfil = identificarPerfil(usuario);

    if (!perfil) {

        return false;
    }

    const caminho = pathname.replace(/\/+$/, "");

    const pertenceAoModulo = (modulo: string) => {

        return caminho === modulo ||
            caminho.startsWith(modulo + "/");
    }

    if (caminho === "/home") {

        return true;
    }

    if (administrador(usuario)) {

        if (
            pertenceAoModulo("/usuarios") ||
            pertenceAoModulo("/turmas") ||
            pertenceAoModulo("/alunos") ||
            pertenceAoModulo("/matriculas")
        ) {

            return true;
        }

        if (administradorGlobal(usuario)) {

            return pertenceAoModulo("/empresas");
        }

        if (administradorInstitucional(usuario)) {

            return caminho === "/empresas";
        }
    }

    if (professor(usuario)) {

        return caminho === "/turmas" ||
            caminho === "/alunos" ||
            caminho === "/matriculas" ||
            pertenceAoModulo("/notas");
    }

    return false;
}
