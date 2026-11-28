
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.MatriculaTurma;

public record MatriculaTurmaResponse(
        Long id,
        Long aluno_id,
        String aluno_nome,
        Long turma_id,
        String turma_nome,
        String disciplina,
        Double media,
        EnumSituacaoAluno situacao
) {

    public MatriculaTurmaResponse(MatriculaTurma matricula) {

        this(
                matricula.getId(),
                matricula.getAluno().getId(),
                matricula.getAluno().getNome(),
                matricula.getTurma().getId(),
                matricula.getTurma().getNome(),
                matricula.getTurma().getDisciplina(),
                matricula.getMedia(),
                matricula.getSituacao()
        );

    }
}
