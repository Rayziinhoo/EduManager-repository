
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.Usuario;

public record UsuarioResponse(

        Long id,

        String nome,

        String cpf,

        String email,

        EnumStatusUsuario status,

        String role,

        Long empresa_id

) {

    public UsuarioResponse(Usuario usuarioEntidade) {

        this(

                usuarioEntidade.getId(),

                usuarioEntidade.getNome(),

                usuarioEntidade.getCpf().toString(),

                usuarioEntidade.getEmail(),

                usuarioEntidade.getStatus(),

                usuarioEntidade.getRole(),

                usuarioEntidade.getEmpresa() != null
                        ? usuarioEntidade.getEmpresa().getId()
                        : null

        );
    }
}
