package com.example.edumanager.domain.repository;

import com.example.edumanager.domain.entities.Aluno;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AlunoRepository extends JpaRepository<Aluno, Long> {
    @Query("""
    SELECT DISTINCT m.aluno
    FROM MatriculaTurma m
    WHERE m.turma.professor.id = :professorId
    """)
    List<Aluno> buscarAlunosDoProfessor(
            @Param("professorId") Long professorId
    );
    List<Aluno> findAllByEmpresa_Id(Long empresaId);
}
