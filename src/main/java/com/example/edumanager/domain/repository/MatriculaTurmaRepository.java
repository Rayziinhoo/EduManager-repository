
package com.example.edumanager.domain.repository;

import com.example.edumanager.domain.entities.MatriculaTurma;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface MatriculaTurmaRepository
        extends JpaRepository<MatriculaTurma, Long> {

    boolean existsByAluno_IdAndTurma_Id(
            Long alunoId,
            Long turmaId
    );

    Optional<MatriculaTurma> findByAluno_IdAndTurma_Id(
            Long alunoId,
            Long turmaId
    );

    List<MatriculaTurma> findAllByTurma_Id(Long turmaId);

    List<MatriculaTurma> findAllByAluno_Id(Long alunoId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<MatriculaTurma> findByIdAndTurma_Professor_Id(
            Long id,
            Long professorId
    );

    boolean existsByAluno_IdAndTurma_Professor_Id(
            Long alunoId,
            Long professorId
    );

    boolean existsByTurma_Id(Long turmaId);

}
