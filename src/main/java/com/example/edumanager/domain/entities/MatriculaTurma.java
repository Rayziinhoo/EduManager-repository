
package com.example.edumanager.domain.entities;

import com.example.edumanager.application.DTOs.EnumSituacaoAluno;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@Entity
@Table(
        name = "tb_matricula_turma",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"aluno_id", "turma_id"}
        )
)
public class MatriculaTurma {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aluno_id", nullable = false)
    private Aluno aluno;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "turma_id", nullable = false)
    private Turma turma;

    private Double media;

    @Enumerated(EnumType.STRING)
    private EnumSituacaoAluno situacao =
            EnumSituacaoAluno.PENDENTE;
}
