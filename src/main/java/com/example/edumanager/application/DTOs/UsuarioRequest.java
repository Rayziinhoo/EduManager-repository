package com.example.edumanager.application.DTOs;

public record UsuarioRequest(
        String nome,
        String email,
        String senha,
        String cpf,
        Long empresa_id
) {
}