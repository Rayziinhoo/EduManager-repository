package com.example.edumanager.application.DTOs;

public record CriarAdminRequest(
        String nome,
        String email,
        String senha,
        String cpf,
        String secretKey,
        Long empresa_id
) {
}