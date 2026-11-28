
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.Nota;

import java.util.Date;

public record NotaResponse(
        Long id,
        Long matricula_id,
        Long aluno_id,
        String aluno_nome,
        Long turma_id,
        String turma_nome,
        double valor,
        EnumStatusTipoAvaliacao tipoAvaliacao,
        Date dataAvaliacao,
        Double media,
        EnumSituacaoAluno situacao
) {

    public NotaResponse(Nota nota) {

        this(
                nota.getId(),
                nota.getMatricula().getId(),
                nota.getMatricula().getAluno().getId(),
                nota.getMatricula().getAluno().getNome(),
                nota.getMatricula().getTurma().getId(),
                nota.getMatricula().getTurma().getNome(),
                nota.getValor(),
                nota.getTipoAvaliacao(),
                nota.getDataAvaliacao(),
                nota.getMatricula().getMedia(),
                nota.getMatricula().getSituacao()
        );

    }
}
