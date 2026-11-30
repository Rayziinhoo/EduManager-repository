
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.domain.entities.Turma;
import com.example.edumanager.domain.entities.Usuario;
import com.example.edumanager.domain.repository.TurmaRepository;
import com.example.edumanager.domain.repository.UsuarioRepository;
import com.example.edumanager.domain.repository.MatriculaTurmaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class TurmaService {

    @Autowired
    private TurmaRepository turmaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MatriculaTurmaRepository matriculaTurmaRepository;

    @Autowired
    private AcessoService acessoService;

    public List<TurmaResponse> listarTodos() {

        var usuario = acessoService.usuarioAtual();

        if (acessoService.administradorGlobal(usuario)) {

            return turmaRepository.findAll()
                    .stream()
                    .map(TurmaResponse::new)
                    .toList();
        }

        if (acessoService.administrador(usuario)) {

            return turmaRepository
                    .findAllByProfessor_Empresa_Id(
                            usuario.getEmpresa().getId()
                    )
                    .stream()
                    .map(TurmaResponse::new)
                    .toList();
        }

        var professor = acessoService.exigirProfessor();

        return turmaRepository
                .findAllByProfessor_Id(professor.getId())
                .stream()
                .map(TurmaResponse::new)
                .toList();
    }

    public TurmaResponse buscarPorId(Long id) {

        var usuario = acessoService.usuarioAtual();

        if (acessoService.administrador(usuario)) {

            Turma turma = buscarTurma(id);

            acessoService.validarEmpresa(
                    usuario,
                    turma.getProfessor().getEmpresa()
            );

            return new TurmaResponse(turma);
        }

        var professor = acessoService.exigirProfessor();

        Turma turma = turmaRepository
                .findByIdAndProfessor_Id(
                        id,
                        professor.getId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Turma nao encontrada!"
                ));

        return new TurmaResponse(turma);
    }

    public TurmaResponse salvarTurma(
            TurmaRequest request,
            Long id
    ) {

        var admin = acessoService.exigirAdmin();

        validarTurma(request);

        Usuario professor = usuarioRepository
                .findById(request.professor_id())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Professor nao encontrado!"
                ));

        if (!"ROLE_USER".equals(professor.getRole())
                || professor.getStatus()
                != EnumStatusUsuario.ATIVO) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Professor invalido ou inativo!"
            );
        }

        acessoService.validarEmpresa(
                admin,
                professor.getEmpresa()
        );

        Turma turmaBanco;

        if (id == null || id == 0L) {

            turmaBanco = new Turma();

        } else {

            turmaBanco = buscarTurma(id);

            acessoService.validarEmpresa(
                    admin,
                    turmaBanco.getProfessor().getEmpresa()
            );

            acessoService.validarVinculoEmpresa(
                    turmaBanco.getProfessor().getEmpresa(),
                    professor.getEmpresa()
            );

            boolean mudouProfessor = turmaBanco.getProfessor() == null
                    || !professor.getId().equals(
                    turmaBanco.getProfessor().getId()
            );

            if (mudouProfessor
                    && matriculaTurmaRepository.existsByTurma_Id(id)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Turma possui alunos matriculados!"
                );
            }
        }

        turmaBanco.setNome(request.nome());
        turmaBanco.setAno(request.ano());
        turmaBanco.setPeriodo(request.periodo());
        turmaBanco.setTurno(request.turno());
        turmaBanco.setDisciplina(request.disciplina());
        turmaBanco.setProfessor(professor);

        turmaRepository.save(turmaBanco);

        return new TurmaResponse(turmaBanco);
    }

    public boolean atualizarStatus(
            EnumStatusTurma status,
            Long id
    ) {

        var admin = acessoService.exigirAdmin();

        if (status == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status obrigatorio!"
            );
        }

        Turma turmaBanco = buscarTurma(id);

        acessoService.validarEmpresa(
                admin,
                turmaBanco.getProfessor().getEmpresa()
        );

        turmaBanco.setStatus(status);

        turmaRepository.save(turmaBanco);

        return true;
    }

    private Turma buscarTurma(Long id) {

        return turmaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Turma nao encontrada!"
                ));
    }

    private void validarTurma(TurmaRequest request) {

        if (request.nome() == null
                || request.nome().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nome da turma obrigatorio!"
            );
        }

        if (request.ano() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ano invalido!"
            );
        }

        if (request.disciplina() == null
                || request.disciplina().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Disciplina obrigatoria!"
            );
        }

        if (request.professor_id() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Professor obrigatorio!"
            );
        }
    }
}
