
package com.example.edumanager.domain.repository;

import com.example.edumanager.domain.entities.Turma;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TurmaRepository
        extends JpaRepository<Turma, Long> {

    List<Turma> findAllByProfessor_Id(
            Long professorId
    );

    Optional<Turma> findByIdAndProfessor_Id(
            Long id,
            Long professorId
    );

    List<Turma> findAllByProfessor_Empresa_Id(
            Long empresaId
    );
}
