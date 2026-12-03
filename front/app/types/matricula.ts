
export type SituacaoAluno =
    | "APROVADO"
    | "REPROVADO"
    | "RECUPERACAO"
    | "PENDENTE";

export class Matricula {

    constructor(

        public id: number | null,

        public aluno_id: number | null,

        public aluno_nome: string,

        public turma_id: number | null,

        public turma_nome: string,

        public disciplina: string,

        public media: number | null,

        public situacao: SituacaoAluno

    ) {}

}

export interface MatriculaRequest {

    aluno_id: number;

    turma_id: number;

}
