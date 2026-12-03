
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.Aluno;

import java.util.Date;

public record AlunoResponse(
        Long id,
        String nome,
        String cpf,
        Date dataNascimento,
        Date dataMatricula,
        EnumStatusAluno status,
        Long empresa_id
) {

    public AlunoResponse(Aluno aluno) {

        this(
                aluno.getId(),
                aluno.getNome(),
                aluno.getCpf(),
                aluno.getDataNascimento(),
                aluno.getDataMatricula(),
                aluno.getStatus(),
                aluno.getEmpresa() != null
                        ? aluno.getEmpresa().getId()
                        : null
        );

    }
}
