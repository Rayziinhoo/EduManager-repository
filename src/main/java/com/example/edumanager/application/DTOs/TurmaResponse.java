
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.Turma;

public record TurmaResponse(
        Long id,
        String nome,
        int ano,
        String periodo,
        String turno,
        String disciplina,
        EnumStatusTurma status,
        Long professor_id,
        String professor_nome
) {

    public TurmaResponse(Turma turma) {

        this(
                turma.getId(),
                turma.getNome(),
                turma.getAno(),
                turma.getPeriodo(),
                turma.getTurno(),
                turma.getDisciplina(),
                turma.getStatus(),
                turma.getProfessor().getId(),
                turma.getProfessor().getNome()
        );

    }
}
