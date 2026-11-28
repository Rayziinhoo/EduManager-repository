
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.application.services.AlunoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alunos")
@Tag(
        name = "Alunos",
        description = "APIs responsaveis pelo gerenciamento de alunos!"
)
public class AlunoController {

    @Autowired
    private AlunoService alunoService;

    @GetMapping
    @Operation(summary = "Listar alunos")
    public ResponseEntity<List<AlunoResponse>> listarTodos() {

        return ResponseEntity.ok(
                alunoService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar aluno por ID")
    public ResponseEntity<AlunoResponse> buscarPorId(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                alunoService.buscarPorId(id)
        );
    }

    @PostMapping("/cadastro")
    @Operation(summary = "Cadastrar aluno")
    public ResponseEntity<AlunoResponse> criar(
            @RequestBody AlunoRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(alunoService.salvarAluno(request, 0L));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar aluno")
    public ResponseEntity<AlunoResponse> atualizar(
            @PathVariable Long id,
            @RequestBody AlunoRequest request
    ) {

        return ResponseEntity.ok(
                alunoService.salvarAluno(request, id)
        );
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualizar status do aluno")
    public ResponseEntity<Void> atualizarStatus(
            @PathVariable Long id,
            @RequestBody AtualizarStatusAlunoRequest request
    ) {

        alunoService.atualizarStatus(
                request.status(),
                id
        );

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/excluir")
    @Operation(summary = "Inativar aluno")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id
    ) {

        alunoService.atualizarStatus(
                EnumStatusAluno.INATIVO,
                id
        );

        return ResponseEntity.ok().build();
    }
}
