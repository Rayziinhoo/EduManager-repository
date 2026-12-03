
export type StatusAluno =
    "ATIVO" | "INATIVO" | "TRANSFERIDO";

export class Aluno {

    constructor(

        public id: number | null,

        public nome: string,

        public cpf: string,

        public dataNascimento: string,

        public dataMatricula: string,

        public status: StatusAluno,

        public empresa_id: number | null

    ) {}

}

export interface AlunoFormProps {

    alunoExistente?: Aluno

}

export interface AlunoRequest {

    nome: string;

    cpf: string;

    dataNascimento: string;

    dataMatricula: string;

    empresa_id: number | null;

}
