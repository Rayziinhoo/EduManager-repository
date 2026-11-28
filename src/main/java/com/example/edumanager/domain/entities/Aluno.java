
package com.example.edumanager.domain.entities;

import com.example.edumanager.application.DTOs.EnumStatusAluno;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Aluno {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String senha;

    @Column(name = "cpf")
    private String cpf;

    private Date dataNascimento;

    private Date dataMatricula;

    @Enumerated(EnumType.STRING)
    private EnumStatusAluno status = EnumStatusAluno.ATIVO;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;

}
