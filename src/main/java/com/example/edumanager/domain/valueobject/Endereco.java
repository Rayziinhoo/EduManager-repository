package com.example.edumanager.domain.valueobjects;

import jakarta.persistence.Embeddable;

@Embeddable
public record Endereco(

        String cep,

        String logradouro,

        String bairro,

        String cidade,

        String uf

) {
}