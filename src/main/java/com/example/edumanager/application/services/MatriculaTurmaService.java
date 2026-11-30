
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.domain.entities.Aluno;
import com.example.edumanager.domain.entities.Turma;
import com.example.edumanager.domain.entities.MatriculaTurma;
import com.example.edumanager.domain.repository.AlunoRepository;
import com.example.edumanager.domain.repository.TurmaRepository;
import com.example.edumanager.domain.repository.MatriculaTurmaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class MatriculaTurmaService {

    @Autowired
    private MatriculaTurmaRepository matriculaTurmaRepository;

    @Autowired
    private AlunoRepository alunoRepository;

    @Autowired
    private TurmaRepository turmaRepository;

    @Autowired
    private AcessoService acessoService;

    public MatriculaTurmaResponse matricular(
            MatriculaTurmaRequest request
    ) {

        var admin = acessoService.exigirAdmin();

        if (request.aluno_id() == null
                || request.turma_id() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Aluno e turma obrigatorios!"
            );
        }

        Aluno aluno = alunoRepository
                .findById(request.aluno_id())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Aluno nao encontrado!"
                        )
                );

        Turma turma = turmaRepository
                .findById(request.turma_id())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Turma nao encontrada!"
                        )
                );

        // Verifica a permissao do administrador

        acessoService.validarEmpresa(
                admin,
                aluno.getEmpresa()
        );

        acessoService.validarEmpresa(
                admin,
                turma.getProfessor().getEmpresa()
        );

        // Verifica se aluno e turma pertencem
        // a mesma instituicao

        acessoService.validarVinculoEmpresa(
                aluno.getEmpresa(),
                turma.getProfessor().getEmpresa()
        );

        if (aluno.getStatus() != EnumStatusAluno.ATIVO) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Aluno nao esta ativo!"
            );
        }

        if (turma.getStatus() != EnumStatusTurma.ABERTA) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Turma esta fechada!"
            );
        }

        boolean existeMatricula = matriculaTurmaRepository
                .existsByAluno_IdAndTurma_Id(
                        aluno.getId(),
                        turma.getId()
                );

        if (existeMatricula) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aluno ja matriculado nesta turma!"
            );
        }

        MatriculaTurma matricula = new MatriculaTurma();

        matricula.setAluno(aluno);
        matricula.setTurma(turma);
        matricula.setMedia(null);
        matricula.setSituacao(EnumSituacaoAluno.PENDENTE);

        matriculaTurmaRepository.save(matricula);

        return new MatriculaTurmaResponse(matricula);
    }

    public List<MatriculaTurmaResponse> listarPorTurma(
            Long turmaId
    ) {

        var usuario = acessoService.usuarioAtual();

        Turma turma;

        if (acessoService.administrador(usuario)) {

            turma = turmaRepository.findById(turmaId)
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Turma nao encontrada!"
                            )
                    );

        } else {

            var professor = acessoService.exigirProfessor();

            turma = turmaRepository
                    .findByIdAndProfessor_Id(
                            turmaId,
                            professor.getId()
                    )
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Turma nao encontrada!"
                            )
                    );
        }

        acessoService.validarEmpresa(
                usuario,
                turma.getProfessor().getEmpresa()
        );

        return matriculaTurmaRepository
                .findAllByTurma_Id(turmaId)
                .stream()
                .filter(matricula ->
                        acessoService.mesmaEmpresa(
                                matricula.getAluno().getEmpresa(),
                                turma.getProfessor().getEmpresa()
                        )
                )
                .map(MatriculaTurmaResponse::new)
                .toList();
    }
}
