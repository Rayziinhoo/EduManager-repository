
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.domain.entities.Usuario;
import com.example.edumanager.domain.repository.CursoRepository;
import com.example.edumanager.domain.repository.UsuarioRepository;
import com.example.edumanager.domain.valueobject.CPF;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
@Transactional
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private CursoRepository cursoRepository;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AcessoService acessoService;

    @Value("${spring.admin.secretkey}")
    private String chaveAdmin;

    // AUTENTICACAO

    public LoginResponse validarUsuarioAutenticadoRetornaToken(
            LoginRequest request
    ) {

        if (request.email() == null
                || request.email().isBlank()
                || request.senha() == null
                || request.senha().isBlank()
                || request.senha().getBytes(
                StandardCharsets.UTF_8
        ).length > 72) {

            return null;
        }

        Usuario usuario = usuarioRepository
                .findByEmailIgnoreCase(
                        request.email().trim()
                )
                .orElse(null);

        if (usuario == null
                || usuario.getStatus()
                != EnumStatusUsuario.ATIVO
                || usuario.getSenha() == null
                || !passwordEncoder.matches(
                request.senha(),
                usuario.getSenha()
        )) {

            return null;
        }

        String token = tokenService.gerarToken(usuario);

        return new LoginResponse(token);
    }

    // CADASTRO INICIAL DE ADMINISTRADOR


    public CriarAdminResponse criarAdmin(
            CriarAdminRequest criarAdminRequest
    ) {

        if (chaveAdmin.isBlank()
                || criarAdminRequest.secretKey() == null
                || !MessageDigest.isEqual(
                chaveAdmin.getBytes(StandardCharsets.UTF_8),
                criarAdminRequest.secretKey()
                        .getBytes(StandardCharsets.UTF_8)
        )) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chave de administrador invalida!"
            );
        }

        String email = validarDados(
                criarAdminRequest.nome(),
                criarAdminRequest.email(),
                criarAdminRequest.cpf()
        );

        validarSenha(criarAdminRequest.senha());

        verificarEmailDisponivel(email, null);

        Usuario usuarioAdminSalvar =
                new Usuario(criarAdminRequest);

        usuarioAdminSalvar.setEmail(email);

        usuarioAdminSalvar.setSenha(
                passwordEncoder.encode(
                        criarAdminRequest.senha()
                )
        );

        usuarioAdminSalvar.setEmpresa(
                acessoService.buscarEmpresa(
                        criarAdminRequest.empresa_id()
                )
        );

        usuarioRepository.save(usuarioAdminSalvar);

        return new CriarAdminResponse(
                usuarioAdminSalvar.getId(),
                "Usuario Salvo com sucesso!"
        );
    }


    // LISTAGEM DE USUARIOS

    public List<UsuarioResponse> listarTodosUsuariosTable() {

        Usuario admin = acessoService.exigirAdmin();

        if (admin.getEmpresa() == null) {

            return usuarioRepository.findAll()
                    .stream()
                    .map(UsuarioResponse::new)
                    .toList();
        }

        return usuarioRepository
                .getUsuariosByEmpresa_Id(
                        admin.getEmpresa().getId()
                )
                .stream()
                .map(UsuarioResponse::new)
                .toList();
    }

    // CADASTRO E ATUALIZACAO

    public UsuarioResponse salvarUsuario(
            UsuarioRequest request,
            Long id
    ) {

        Usuario admin = acessoService.exigirAdmin();

        String email = validarDados(
                request.nome(),
                request.email(),
                request.cpf()
        );

        Usuario usuarioBanco;

        if (id == null || id == 0L) {

            validarSenha(request.senha());

            usuarioBanco = new Usuario();

            usuarioBanco.setRole("ROLE_USER");
            usuarioBanco.setStatus(EnumStatusUsuario.ATIVO);
            usuarioBanco.setEmpresa(
                    acessoService.resolverEmpresaCadastro(
                            admin,
                            request.empresa_id()
                    )
            );

        } else {

            usuarioBanco = buscarProfessorAdministrado(
                    id,
                    admin
            );

            if (request.empresa_id() != null
                    && !Objects.equals(
                    request.empresa_id(),
                    acessoService.empresaId(
                            usuarioBanco.getEmpresa()
                    )
            )) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Nao e permitido alterar a empresa do professor!"
                );
            }

            if (request.senha() != null
                    && !request.senha().isEmpty()) {

                validarSenha(request.senha());
            }
        }

        verificarEmailDisponivel(
                email,
                usuarioBanco.getId()
        );

        usuarioBanco.setNome(request.nome().trim());
        usuarioBanco.setCpf(new CPF(request.cpf()));
        usuarioBanco.setEmail(email);

        if (request.senha() != null
                && !request.senha().isEmpty()) {

            usuarioBanco.setSenha(
                    passwordEncoder.encode(request.senha())
            );
        }

        usuarioRepository.save(usuarioBanco);

        return new UsuarioResponse(usuarioBanco);
    }

    // CONSULTA POR ID

    public UsuarioResponse buscarPorId(Long id) {

        Usuario usuarioAtual = acessoService.usuarioAtual();

        if (!acessoService.administrador(usuarioAtual)
                && !usuarioAtual.getId().equals(id)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Usuario nao encontrado!"
            );
        }

        Usuario usuarioBanco = buscarUsuario(id);

        if (acessoService.administrador(usuarioAtual)) {

            validarEmpresa(usuarioAtual, usuarioBanco);
        }

        return new UsuarioResponse(usuarioBanco);
    }

    // ATUALIZACAO DE STATUS

    public boolean atualizarStatus(
            EnumStatusUsuario status,
            Long id
    ) {

        Usuario admin = acessoService.exigirAdmin();

        if (status == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status obrigatorio!"
            );
        }

        Usuario usuarioBanco =
                buscarProfessorAdministrado(id, admin);

        usuarioBanco.setStatus(status);

        usuarioRepository.save(usuarioBanco);

        return true;
    }

    // MATRICULA LEGADA EM CURSOS

    public boolean matricularAluno(
            Long id,
            MatriculaRequest request
    ) {

        Usuario admin = acessoService.exigirAdmin();

        Usuario usuarioBanco =
                buscarProfessorAdministrado(id, admin);

        if (admin.getEmpresa() != null
                || usuarioBanco.getEmpresa() != null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Matricula em cursos sem isolamento por empresa!"
            );
        }

        if (request.curso_id() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Curso obrigatorio!"
            );
        }

        var curso = cursoRepository
                .findById(request.curso_id())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Curso nao encontrado!"
                ));

        boolean matriculado = usuarioBanco.getCursos()
                .stream()
                .anyMatch(c -> c.getId().equals(curso.getId()));

        if (!matriculado) {

            usuarioBanco.matricular(curso);

            usuarioRepository.save(usuarioBanco);
        }

        return true;
    }

    // USUARIO AUTENTICADO

    public UsuarioLogado getUsuarioLogado() {

        return new UsuarioLogado(
                acessoService.usuarioAtual()
        );
    }

    public UsuarioResponse BuscarUsuarioLogado() {

        return new UsuarioResponse(
                acessoService.usuarioAtual()
        );
    }

    // METODOS AUXILIARES

    private Usuario buscarUsuario(Long id) {

        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario nao encontrado!"
                ));
    }

    private Usuario buscarProfessorAdministrado(
            Long id,
            Usuario admin
    ) {

        Usuario usuario = buscarUsuario(id);

        validarEmpresa(admin, usuario);

        if (!"ROLE_USER".equals(usuario.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Operacao permitida somente para professores!"
            );
        }

        return usuario;
    }

    private void validarEmpresa(
            Usuario admin,
            Usuario usuario
    ) {

        acessoService.validarEmpresa(
                admin,
                usuario.getEmpresa()
        );
    }

    private String validarDados(
            String nome,
            String email,
            String cpf
    ) {

        if (nome == null || nome.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nome obrigatorio!"
            );
        }

        if (email == null
                || !email.trim().matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
        )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email invalido!"
            );
        }

        if (!CPF.isValidCpf(cpf)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "CPF invalido!"
            );
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void verificarEmailDisponivel(
            String email,
            Long id
    ) {

        var usuarioExistente = usuarioRepository
                .findByEmailIgnoreCase(email);

        if (usuarioExistente.isPresent()
                && !Objects.equals(
                usuarioExistente.get().getId(),
                id
        )) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email ja cadastrado!"
            );
        }
    }

    private void validarSenha(String senha) {

        if (senha == null
                || senha.isBlank()
                || senha.length() < 8
                || senha.getBytes(
                StandardCharsets.UTF_8
        ).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Senha deve ter no minimo 8 caracteres "
                            + "e no maximo 72 bytes!"
            );
        }
    }
}
