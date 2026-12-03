
import { SituacaoAluno } from "./matricula";

export type TipoAvaliacaoValida =
    | "PROVA"
    | "TRABALHO"
    | "RECUPERACAO";

export type TipoAvaliacao =
    | TipoAvaliacaoValida
    | "INVALIDA";

export class Nota {

    constructor(

        public id: number | null,

        public matricula_id: number | null,

        public aluno_id: number | null,

        public aluno_nome: string,

        public turma_id: number | null,

        public turma_nome: string,

        public valor: number,

        public tipoAvaliacao: TipoAvaliacao,

        public dataAvaliacao: string,

        public media: number | null,

        public situacao: SituacaoAluno

    ) {}

}

export interface NotaFormProps {

    notaExistente?: Nota

}

export interface NotaRequest {

    matricula_id: number;

    valor: number;

    tipoAvaliacao: TipoAvaliacaoValida;

    dataAvaliacao: string;

}

export interface AtualizarNotaRequest {

    valor: number;

    tipoAvaliacao: TipoAvaliacaoValida;

    dataAvaliacao: string;

}


export interface NotaState {

    filtroTurma: string;

    filtroAluno: string;

    filtroAvaliacao: string;

}

