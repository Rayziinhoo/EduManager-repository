
package com.example.edumanager.application.DTOs;

public record TurmaRequest(
        String nome,
        int ano,
        String periodo,
        String turno,
        String disciplina,
        Long professor_id
) {
}
