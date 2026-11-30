
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.Empresa;

public record EmpresaResponse(
        Long id,
        String razaoSocial,
        String nomeFantasia,
        String cnpj
) {

    public EmpresaResponse(Empresa empresa) {

        this(
                empresa.getId(),
                empresa.getRazaoSocial(),
                empresa.getNomeFantasia(),
                empresa.getCnpj()
        );

    }
}
