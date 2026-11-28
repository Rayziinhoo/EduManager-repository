
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.domain.entities.Aluno;
import com.example.edumanager.domain.repository.AlunoRepository;
import com.example.edumanager.domain.repository.MatriculaTurmaRepository;
import com.example.edumanager.domain.valueobject.CPF;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class AlunoService {

    @Autowired
    private AlunoRepository alunoRepository;

    @Autowired
    private MatriculaTurmaRepository matriculaTurmaRepository;

    @Autowired
    private AcessoService acessoService;

    public List<AlunoResponse> listarTodos() {

        var usuario = acessoService.usuarioAtual();

        if (acessoService.administradorGlobal(usuario)) {

            return alunoRepository.findAll()
                    .stream()
                    .map(AlunoResponse::new)
                    .toList();
        }

        if (acessoService.administrador(usuario)) {

            return alunoRepository
                    .findAllByEmpresa_Id(
                            usuario.getEmpresa().getId()
                    )
                    .stream()
                    .map(AlunoResponse::new)
                    .toList();
        }

        var professor = acessoService.exigirProfessor();

        return alunoRepository
                .buscarAlunosDoProfessor(professor.getId())
                .stream()
                .filter(aluno -> acessoService.mesmaEmpresa(
                        professor.getEmpresa(),
                        aluno.getEmpresa()
                ))
                .map(AlunoResponse::new)
                .toList();
    }

    public AlunoResponse buscarPorId(Long id) {

        var usuario = acessoService.usuarioAtual();

        Aluno aluno = buscarAluno(id);

        acessoService.validarEmpresa(
                usuario,
                aluno.getEmpresa()
        );

        if (!acessoService.administrador(usuario)) {

            var professor = acessoService.exigirProfessor();

            boolean permitido = matriculaTurmaRepository
                    .existsByAluno_IdAndTurma_Professor_Id(
                            id,
                            professor.getId()
                    );

            if (!permitido) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aluno nao encontrado!"
                );
            }
        }

        return new AlunoResponse(aluno);
    }

    public AlunoResponse salvarAluno(
            AlunoRequest request,
            Long id
    ) {

        var admin = acessoService.exigirAdmin();

        validarAluno(request);

        Aluno alunoBanco;

        if (id == null || id == 0L) {

            alunoBanco = new Aluno();

            alunoBanco.setEmpresa(
                    acessoService.resolverEmpresaCadastro(
                            admin,
                            request.empresa_id()
                    )
            );

        } else {

            alunoBanco = buscarAluno(id);

            acessoService.validarEmpresa(
                    admin,
                    alunoBanco.getEmpresa()
            );

            if (request.empresa_id() != null
                    && !Objects.equals(
                    request.empresa_id(),
                    acessoService.empresaId(
                            alunoBanco.getEmpresa()
                    )
            )) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Nao e permitido alterar a empresa do aluno!"
                );
            }
        }

        alunoBanco.setNome(request.nome());

        alunoBanco.setCpf(
                request.cpf().replaceAll("\\D", "")
        );

        alunoBanco.setDataNascimento(
                request.dataNascimento()
        );

        alunoBanco.setDataMatricula(
                request.dataMatricula()
        );

        alunoRepository.save(alunoBanco);

        return new AlunoResponse(alunoBanco);
    }

    public boolean atualizarStatus(
            EnumStatusAluno status,
            Long id
    ) {

        var admin = acessoService.exigirAdmin();

        if (status == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status obrigatorio!"
            );
        }

        Aluno alunoBanco = buscarAluno(id);

        acessoService.validarEmpresa(
                admin,
                alunoBanco.getEmpresa()
        );

        alunoBanco.setStatus(status);

        alunoRepository.save(alunoBanco);

        return true;
    }

    private Aluno buscarAluno(Long id) {

        return alunoRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Aluno nao encontrado!"
                        )
                );
    }

    private void validarAluno(AlunoRequest request) {

        if (request.nome() == null
                || request.nome().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nome obrigatorio!"
            );
        }

        if (!CPF.isValidCpf(request.cpf())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "CPF invalido!"
            );
        }
    }
}
