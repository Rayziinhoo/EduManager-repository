
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.MatriculaTurmaRequest;
import com.example.edumanager.application.DTOs.MatriculaTurmaResponse;
import com.example.edumanager.application.services.MatriculaTurmaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/matriculas-turmas")
@Tag(
        name = "Matriculas",
        description = "APIs responsaveis pelas matriculas dos alunos nas turmas!"
)
public class MatriculaTurmaController {

    @Autowired
    private MatriculaTurmaService matriculaTurmaService;

    @PostMapping
    @Operation(summary = "Matricular aluno em uma turma")
    public ResponseEntity<MatriculaTurmaResponse> matricular(
            @RequestBody MatriculaTurmaRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(matriculaTurmaService.matricular(request));
    }

    @GetMapping("/turma/{turmaId}")
    @Operation(summary = "Listar matriculas de uma turma")
    public ResponseEntity<List<MatriculaTurmaResponse>> listarPorTurma(
            @PathVariable Long turmaId
    ) {

        return ResponseEntity.ok(
                matriculaTurmaService.listarPorTurma(turmaId)
        );
    }
}
