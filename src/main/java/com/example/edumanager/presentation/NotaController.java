
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.application.services.NotaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notas")
@Tag(
        name = "Notas",
        description = "APIs responsaveis pelo lancamento e gerenciamento de notas!"
)
public class NotaController {

    @Autowired
    private NotaService notaService;

    @GetMapping
    @Operation(summary = "Listar notas do professor")
    public ResponseEntity<List<NotaResponse>> listarTodos() {

        return ResponseEntity.ok(
                notaService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar nota por ID")
    public ResponseEntity<NotaResponse> buscarPorId(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                notaService.buscarPorId(id)
        );
    }

    @PostMapping
    @Operation(summary = "Lancar nota de um aluno")
    public ResponseEntity<NotaResponse> criar(
            @RequestBody NotaRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(notaService.criar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar nota")
    public ResponseEntity<NotaResponse> atualizar(
            @PathVariable Long id,
            @RequestBody AtualizarNotaRequest request
    ) {

        return ResponseEntity.ok(
                notaService.atualizar(id, request)
        );
    }

    @DeleteMapping("/{id}/excluir")
    @Operation(summary = "Invalidar nota")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id
    ) {

        notaService.excluir(id);

        return ResponseEntity.ok().build();
    }
}
