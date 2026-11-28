
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.EnumStatusUsuario;
import com.example.edumanager.application.DTOs.UsuarioLogado;
import com.example.edumanager.domain.entities.Usuario;
import com.example.edumanager.domain.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.example.edumanager.domain.entities.Empresa;
import com.example.edumanager.domain.repository.EmpresaRepository;
import java.util.Objects;

@Service
public class AcessoService {

    @Autowired
    private EmpresaRepository empresaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public Usuario usuarioAtual() {

        var autenticacao = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (autenticacao == null
                || !autenticacao.isAuthenticated()
                || !(autenticacao.getPrincipal()
                instanceof UsuarioLogado usuarioLogado)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Usuario nao autenticado!"
            );
        }

        Usuario usuario = usuarioRepository
                .findById(usuarioLogado.id())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario nao encontrado!"
                ));

        if (usuario.getStatus() != EnumStatusUsuario.ATIVO) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Usuario sem permissao de acesso!"
            );
        }

        return usuario;
    }

    public boolean administrador(Usuario usuario) {

        return "ROLE_ADMIN".equals(usuario.getRole());
    }

    public Usuario exigirAdmin() {

        Usuario usuario = usuarioAtual();

        if (!administrador(usuario)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso exclusivo para administradores!"
            );
        }

        return usuario;
    }

    public Usuario exigirProfessor() {

        Usuario usuario = usuarioAtual();

        if (!"ROLE_USER".equals(usuario.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso exclusivo para professores!"
            );
        }

        return usuario;
    }


    public Long empresaId(Empresa empresa) {

        return empresa != null
                ? empresa.getId()
                : null;
    }

    public boolean mesmaEmpresa(
            Empresa primeira,
            Empresa segunda
    ) {

        return Objects.equals(
                empresaId(primeira),
                empresaId(segunda)
        );
    }

    public boolean administradorGlobal(Usuario usuario) {

        return administrador(usuario)
                && usuario.getEmpresa() == null;
    }

    public void validarEmpresa(
            Usuario usuario,
            Empresa empresa
    ) {

        if (administradorGlobal(usuario)) {
            return;
        }

        if (!mesmaEmpresa(
                usuario.getEmpresa(),
                empresa
        )) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Registro nao encontrado!"
            );
        }
    }

    public void validarVinculoEmpresa(
            Empresa primeira,
            Empresa segunda
    ) {

        if (!mesmaEmpresa(primeira, segunda)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Empresas diferentes!"
            );
        }
    }

    public Empresa buscarEmpresa(Long id) {

        if (id == null) {
            return null;
        }

        return empresaRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Empresa nao encontrada!"
                        )
                );
    }

    public Empresa resolverEmpresaCadastro(
            Usuario admin,
            Long empresaId
    ) {

        if (!administrador(admin)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso exclusivo para administradores!"
            );
        }

        if (administradorGlobal(admin)) {

            return buscarEmpresa(empresaId);
        }

        if (empresaId != null
                && !Objects.equals(
                empresaId,
                admin.getEmpresa().getId()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Empresa nao autorizada!"
            );
        }

        return admin.getEmpresa();
    }

}
