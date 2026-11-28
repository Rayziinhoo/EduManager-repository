
package com.example.edumanager.domain.entities;

import com.example.edumanager.application.DTOs.EnumStatusTipoAvaliacao;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Nota {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private double valor;

    private EnumStatusTipoAvaliacao tipoAvaliacao;

    private Date dataAvaliacao;


    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "matricula_id", nullable = false)
    private MatriculaTurma matricula;
}
