package com.example.edumanager.application.DTOs;

import java.util.Date;

public record AlunoRequest(
        String nome,
        String cpf,
        Date dataNascimento,
        Date dataMatricula,
        Long empresa_id
) {
}