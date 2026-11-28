
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.application.services.TurmaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/turmas")
@Tag(
        name = "Turmas",
        description = "APIs responsaveis pelo gerenciamento de turmas!"
)
public class TurmaController {

    @Autowired
    private TurmaService turmaService;

    @GetMapping
    @Operation(summary = "Listar turmas")
    public ResponseEntity<List<TurmaResponse>> listarTodos() {

        return ResponseEntity.ok(
                turmaService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar turma por ID")
    public ResponseEntity<TurmaResponse> buscarPorId(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                turmaService.buscarPorId(id)
        );
    }

    @PostMapping("/cadastro")
    @Operation(summary = "Cadastrar turma")
    public ResponseEntity<TurmaResponse> criar(
            @RequestBody TurmaRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(turmaService.salvarTurma(request, 0L));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar turma")
    public ResponseEntity<TurmaResponse> atualizar(
            @PathVariable Long id,
            @RequestBody TurmaRequest request
    ) {

        return ResponseEntity.ok(
                turmaService.salvarTurma(request, id)
        );
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualizar status da turma")
    public ResponseEntity<Void> atualizarStatus(
            @PathVariable Long id,
            @RequestBody AtualizarStatusTurmaRequest request
    ) {

        turmaService.atualizarStatus(
                request.status(),
                id
        );

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/excluir")
    @Operation(summary = "Fechar turma")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id
    ) {

        turmaService.atualizarStatus(
                EnumStatusTurma.FECHADA,
                id
        );

        return ResponseEntity.ok().build();
    }
}
