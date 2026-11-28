
package com.example.edumanager.application.DTOs;

import com.example.edumanager.domain.entities.Usuario;
import com.example.edumanager.domain.valueobject.CPF;

import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;

public record UsuarioLogado(
        Long id,
        String email,
        CPF cpf,
        Collection<? extends GrantedAuthority> authorities,
        Long empresa_id
) {

    public UsuarioLogado(Usuario usuario) {

        this(
                usuario.getId(),
                usuario.getEmail(),
                usuario.getCpf(),
                usuario.getAuthorities(),
                usuario.getEmpresa() != null
                        ? usuario.getEmpresa().getId()
                        : null
        );

    }
}
