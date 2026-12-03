
export type RoleUsuario =
    "ROLE_ADMIN" | "ROLE_USER";

export class Usuario {

    constructor(

        public id: number | null,

        public nome: string,

        public email: string,

        public status: string,

        public cpf: string,

        public senha: string,

        public role?: RoleUsuario,

        public empresa_id?: number | null

    ) {}

}

export interface UsuarioFormProps {

    usuarioExistente?: Usuario

}

export interface UsuarioRequest {

    nome: string;

    email: string;

    senha: string;

    cpf: string;

    empresa_id: number | null;

}
