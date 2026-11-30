
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.domain.entities.Nota;
import com.example.edumanager.domain.entities.MatriculaTurma;
import com.example.edumanager.domain.repository.NotaRepository;
import com.example.edumanager.domain.repository.MatriculaTurmaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.MathContext;
import java.util.Date;
import java.util.List;

@Service
@Transactional
public class NotaService {

    @Autowired
    private NotaRepository notaRepository;

    @Autowired
    private MatriculaTurmaRepository matriculaTurmaRepository;

    @Autowired
    private AcessoService acessoService;

    private static final double NOTA_MINIMA = 0.0;
    private static final double NOTA_MAXIMA = 10.0;
    private static final double MEDIA_APROVACAO = 7.0;

    public List<NotaResponse> listarTodos() {

        var professor = acessoService.exigirProfessor();

        return notaRepository
                .findAllByMatricula_Turma_Professor_Id(
                        professor.getId()
                )
                .stream()
                .filter(nota -> acessoService.mesmaEmpresa(
                        professor.getEmpresa(),
                        nota.getMatricula()
                                .getAluno()
                                .getEmpresa()
                ))
                .map(NotaResponse::new)
                .toList();
    }

    public NotaResponse buscarPorId(Long id) {

        var professor = acessoService.exigirProfessor();

        return new NotaResponse(
                buscarNota(id, professor.getId())
        );
    }

    public NotaResponse criar(NotaRequest request) {

        var professor = acessoService.exigirProfessor();

        validarNota(
                request.valor(),
                request.tipoAvaliacao(),
                request.dataAvaliacao()
        );

        MatriculaTurma matricula = buscarMatricula(
                request.matricula_id(),
                professor.getId()
        );

        validarMatricula(matricula);

        Nota nota = new Nota();

        nota.setValor(request.valor());
        nota.setTipoAvaliacao(request.tipoAvaliacao());
        nota.setDataAvaliacao(request.dataAvaliacao());
        nota.setMatricula(matricula);

        notaRepository.saveAndFlush(nota);

        calcularMedia(matricula);

        return new NotaResponse(nota);
    }

    public NotaResponse atualizar(
            Long id,
            AtualizarNotaRequest request
    ) {

        var professor = acessoService.exigirProfessor();

        validarNota(
                request.valor(),
                request.tipoAvaliacao(),
                request.dataAvaliacao()
        );

        MatriculaTurma matricula = buscarMatriculaDaNota(
                id,
                professor.getId()
        );

        validarMatricula(matricula);

        Nota notaBanco = buscarNota(
                id,
                professor.getId()
        );

        if (notaBanco.getTipoAvaliacao()
                == EnumStatusTipoAvaliacao.INVALIDA) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Nota ja invalidada!"
            );
        }

        notaBanco.setValor(request.valor());
        notaBanco.setTipoAvaliacao(request.tipoAvaliacao());
        notaBanco.setDataAvaliacao(request.dataAvaliacao());

        notaRepository.saveAndFlush(notaBanco);

        calcularMedia(matricula);

        return new NotaResponse(notaBanco);
    }

    public boolean excluir(Long id) {

        var professor = acessoService.exigirProfessor();

        MatriculaTurma matricula = buscarMatriculaDaNota(
                id,
                professor.getId()
        );

        validarMatricula(matricula);

        Nota notaBanco = buscarNota(
                id,
                professor.getId()
        );

        notaBanco.setTipoAvaliacao(
                EnumStatusTipoAvaliacao.INVALIDA
        );

        notaRepository.saveAndFlush(notaBanco);

        calcularMedia(matricula);

        return true;
    }

    private void calcularMedia(MatriculaTurma matricula) {

        List<Nota> notas = notaRepository
                .findAllByMatricula_IdAndTipoAvaliacaoNot(
                        matricula.getId(),
                        EnumStatusTipoAvaliacao.INVALIDA
                );

        if (notas.isEmpty()) {

            matricula.setMedia(null);
            matricula.setSituacao(
                    EnumSituacaoAluno.PENDENTE
            );

        } else {

            BigDecimal soma = notas.stream()
                    .map(nota -> BigDecimal.valueOf(
                            nota.getValor()
                    ))
                    .reduce(
                            BigDecimal.ZERO,
                            BigDecimal::add
                    );

            BigDecimal quantidade =
                    BigDecimal.valueOf(notas.size());

            BigDecimal media = soma.divide(
                    quantidade,
                    MathContext.DECIMAL64
            );

            matricula.setMedia(media.doubleValue());

            BigDecimal minimoParaAprovacao =
                    BigDecimal.valueOf(MEDIA_APROVACAO)
                            .multiply(quantidade);

            if (soma.compareTo(minimoParaAprovacao) >= 0) {

                matricula.setSituacao(
                        EnumSituacaoAluno.APROVADO
                );

            } else {

                matricula.setSituacao(
                        EnumSituacaoAluno.REPROVADO
                );
            }
        }

        matriculaTurmaRepository.save(matricula);
    }

    private void validarNota(
            Double valor,
            EnumStatusTipoAvaliacao tipoAvaliacao,
            Date dataAvaliacao
    ) {

        if (valor == null
                || !Double.isFinite(valor)
                || valor < NOTA_MINIMA
                || valor > NOTA_MAXIMA) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A nota deve estar entre 0 e 10!"
            );
        }

        if (tipoAvaliacao == null
                || tipoAvaliacao
                == EnumStatusTipoAvaliacao.INVALIDA) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tipo de avaliacao invalido!"
            );
        }

        if (dataAvaliacao == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Data da avaliacao obrigatoria!"
            );
        }
    }

    private void validarMatricula(
            MatriculaTurma matricula
    ) {

        if (matricula.getTurma().getStatus()
                != EnumStatusTurma.ABERTA) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Turma esta fechada!"
            );
        }

        if (matricula.getAluno().getStatus()
                != EnumStatusAluno.ATIVO) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aluno nao esta ativo!"
            );
        }
    }


    private MatriculaTurma buscarMatricula(
            Long matriculaId,
            Long professorId
    ) {

        if (matriculaId == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Matricula obrigatoria!"
            );
        }

        MatriculaTurma matricula = matriculaTurmaRepository
                .findByIdAndTurma_Professor_Id(
                        matriculaId,
                        professorId
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Matricula nao encontrada!"
                        )
                );

        acessoService.validarVinculoEmpresa(
                matricula.getAluno().getEmpresa(),
                matricula.getTurma()
                        .getProfessor()
                        .getEmpresa()
        );

        return matricula;
    }


    private MatriculaTurma buscarMatriculaDaNota(
            Long notaId,
            Long professorId
    ) {

        Long matriculaId = notaRepository
                .buscarMatriculaIdDaNota(
                        notaId,
                        professorId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Nota nao encontrada!"
                ));

        return buscarMatricula(
                matriculaId,
                professorId
        );
    }


    private Nota buscarNota(
            Long id,
            Long professorId
    ) {

        Nota nota = notaRepository
                .findByIdAndMatricula_Turma_Professor_Id(
                        id,
                        professorId
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Nota nao encontrada!"
                        )
                );

        acessoService.validarVinculoEmpresa(
                nota.getMatricula()
                        .getAluno()
                        .getEmpresa(),
                nota.getMatricula()
                        .getTurma()
                        .getProfessor()
                        .getEmpresa()
        );

        return nota;
    }

}
