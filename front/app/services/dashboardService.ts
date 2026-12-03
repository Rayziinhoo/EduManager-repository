
import {
    Dashboard,
    DesempenhoAcademico,
    ResumoTurma
} from "../types/dashboard";

import { Matricula } from "../types/matricula";

import { buscarListaEmpresa } from "./empresaService";
import { buscarListaUsuario } from "./usuarioService";
import { buscarListaTurma } from "./turmaService";
import { buscarListaAluno } from "./alunoService";
import { buscarListaNota } from "./notaService";

import {
    buscarMatriculasPorTurma
} from "./matriculaService";

import { PerfilUsuario } from "./permissaoService";

function calcularDesempenho(
    matriculas: Matricula[]
): DesempenhoAcademico {

    const aprovados = matriculas.filter(

        matricula => matricula.situacao === "APROVADO"

    ).length;

    const reprovados = matriculas.filter(

        matricula => matricula.situacao === "REPROVADO"

    ).length;

    const pendentes = matriculas.filter(

        matricula => matricula.situacao === "PENDENTE"

    ).length;

    const recuperacao = matriculas.filter(

        matricula => matricula.situacao === "RECUPERACAO"

    ).length;

    const taxaAprovacao = matriculas.length > 0

        ? (aprovados / matriculas.length) * 100

        : 0;

    return {

        matriculas: matriculas.length,

        aprovados,

        reprovados,

        pendentes,

        recuperacao,

        taxaAprovacao
    };
}

export async function buscarDashboard(
    perfil: PerfilUsuario
): Promise<Dashboard> {

    const ehAdministrador =

        perfil === "ADMIN_GLOBAL" ||

        perfil === "ADMIN_INSTITUCIONAL";

    const [
        turmas,
        alunos,
        usuarios,
        empresas,
        notas
    ] = await Promise.all([

        buscarListaTurma(),

        buscarListaAluno(),

        ehAdministrador

            ? buscarListaUsuario()

            : Promise.resolve([]),

        perfil === "ADMIN_GLOBAL"

            ? buscarListaEmpresa()

            : Promise.resolve([]),

        perfil === "PROFESSOR"

            ? buscarListaNota()

            : Promise.resolve([])

    ]);

    const professores = usuarios.filter(

        usuario =>

            usuario.role === "ROLE_USER" &&

            usuario.status !== "EXCLUIDO"
    );

    const turmasComMatriculas = await Promise.all(

        turmas.map(async (turma) => {

            if (turma.id === null) {

                throw new Error("Turma sem identificador!");
            }

            const matriculas =
                await buscarMatriculasPorTurma(turma.id);

            return {

                turma,

                matriculas
            };
        })
    );

    const todasMatriculas =
        turmasComMatriculas.flatMap(

            item => item.matriculas
        );

    const resumoTurmas: ResumoTurma[] =
        turmasComMatriculas.map(

            ({ turma, matriculas }) => ({

                id: turma.id!,

                nome: turma.nome,

                disciplina: turma.disciplina,

                professor: turma.professor_nome,

                status: turma.status,

                ...calcularDesempenho(matriculas)

            })
        );

    return {

        empresas: empresas.length,

        professores: professores.length,

        professoresAtivos: professores.filter(

            professor => professor.status === "ATIVO"

        ).length,

        turmas: turmas.length,

        turmasAbertas: turmas.filter(

            turma => turma.status === "ABERTA"

        ).length,

        turmasFechadas: turmas.filter(

            turma => turma.status === "FECHADA"

        ).length,

        alunos: alunos.length,

        alunosAtivos: alunos.filter(

            aluno => aluno.status === "ATIVO"

        ).length,

        avaliacoesValidas: notas.filter(

            nota => nota.tipoAvaliacao !== "INVALIDA"

        ).length,

        avaliacoesInvalidadas: notas.filter(

            nota => nota.tipoAvaliacao === "INVALIDA"

        ).length,

        ...calcularDesempenho(todasMatriculas),

        resumoTurmas
    };
}
