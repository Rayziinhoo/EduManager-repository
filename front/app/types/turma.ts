
export type StatusTurma =
    "ABERTA" | "FECHADA";

export class Turma {

    constructor(

        public id: number | null,

        public nome: string,

        public ano: number,

        public periodo: string,

        public turno: string,

        public disciplina: string,

        public status: StatusTurma,

        public professor_id: number | null,

        public professor_nome: string

    ) {}

}

export interface TurmaFormProps {

    turmaExistente?: Turma

}

export interface TurmaRequest {

    nome: string;

    ano: number;

    periodo: string;

    turno: string;

    disciplina: string;

    professor_id: number;

}
