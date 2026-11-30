
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.EmpresaRequest;
import com.example.edumanager.application.DTOs.EmpresaResponse;
import com.example.edumanager.application.services.EmpresaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/empresas")
@Tag(
        name = "Empresas",
        description = "APIs responsaveis pelo gerenciamento de empresas!"
)
public class EmpresaController {

    @Autowired
    private EmpresaService empresaService;

    @GetMapping
    @Operation(summary = "Listar empresas")
    public ResponseEntity<List<EmpresaResponse>> listarTodos() {

        return ResponseEntity.ok(
                empresaService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar empresa por ID")
    public ResponseEntity<EmpresaResponse> buscarPorId(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                empresaService.buscarPorId(id)
        );
    }

    @PostMapping("/cadastro")
    @Operation(summary = "Cadastrar empresa")
    public ResponseEntity<EmpresaResponse> criar(
            @RequestBody EmpresaRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        empresaService.salvarEmpresa(
                                request,
                                0L
                        )
                );
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar empresa")
    public ResponseEntity<EmpresaResponse> atualizar(
            @PathVariable Long id,
            @RequestBody EmpresaRequest request
    ) {

        if (id <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "ID invalido!"
            );
        }

        return ResponseEntity.ok(
                empresaService.salvarEmpresa(
                        request,
                        id
                )
        );
    }
}
