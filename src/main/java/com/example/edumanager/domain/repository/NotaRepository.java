
package com.example.edumanager.domain.repository;

import com.example.edumanager.application.DTOs.EnumStatusTipoAvaliacao;
import com.example.edumanager.domain.entities.Nota;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotaRepository extends JpaRepository<Nota, Long> {

    List<Nota> findAllByMatricula_IdAndTipoAvaliacaoNot(
            Long matriculaId,
            EnumStatusTipoAvaliacao tipoAvaliacao
    );

    List<Nota> findAllByMatricula_Turma_Professor_Id(
            Long professorId
    );

    Optional<Nota> findByIdAndMatricula_Turma_Professor_Id(
            Long id,
            Long professorId
    );

    @Query("""
    SELECT n.matricula.id
    FROM Nota n
    WHERE n.id = :id
    AND n.matricula.turma.professor.id = :professorId
    """)
    Optional<Long> buscarMatriculaIdDaNota(
            @Param("id") Long id,
            @Param("professorId") Long professorId
    );

}
