
export interface DesempenhoAcademico {

    matriculas: number;

    aprovados: number;

    reprovados: number;

    pendentes: number;

    recuperacao: number;

    taxaAprovacao: number;
}

export interface ResumoTurma
    extends DesempenhoAcademico {

    id: number;

    nome: string;

    disciplina: string;

    professor: string;

    status: "ABERTA" | "FECHADA";
}

export interface Dashboard
    extends DesempenhoAcademico {

    empresas: number;

    professores: number;

    professoresAtivos: number;

    turmas: number;

    turmasAbertas: number;

    turmasFechadas: number;

    alunos: number;

    alunosAtivos: number;

    avaliacoesValidas: number;

    avaliacoesInvalidadas: number;

    resumoTurmas: ResumoTurma[];
}
