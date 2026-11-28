
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.application.services.UsuarioService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/usuarios")
@Tag(
        name = "Usuarios",
        description = "APIs responsaveis pelo gerenciamento de usuarios!"
)
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/admin")
    public ResponseEntity<CriarAdminResponse> criarAdmin(
            @RequestBody CriarAdminRequest request
    ) {

        return ResponseEntity.ok(
                usuarioService.criarAdmin(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listarTodos() {

        return ResponseEntity.ok(
                usuarioService.listarTodosUsuariosTable()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> buscarPorId(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                usuarioService.buscarPorId(id)
        );
    }

    @PostMapping("/cadastro")
    public ResponseEntity<UsuarioResponse> criar(
            @RequestBody UsuarioRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        usuarioService.salvarUsuario(request, 0L)
                );
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> atualizar(
            @PathVariable Long id,
            @RequestBody UsuarioRequest request
    ) {

        if (id <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "ID invalido!"
            );
        }

        return ResponseEntity.ok(
                usuarioService.salvarUsuario(request, id)
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> atualizarStatus(
            @PathVariable Long id,
            @RequestBody AtualizarStatusRequest request
    ) {

        usuarioService.atualizarStatus(
                request.status(),
                id
        );

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/excluir")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id
    ) {

        usuarioService.atualizarStatus(
                EnumStatusUsuario.EXCLUIDO,
                id
        );

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/matricular")
    public ResponseEntity<Void> matricular(
            @PathVariable Long id,
            @RequestBody MatriculaRequest request
    ) {

        usuarioService.matricularAluno(id, request);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/buscarusuariologado")
    public ResponseEntity<UsuarioResponse> buscarUsuarioLogado() {

        return ResponseEntity.ok(
                usuarioService.BuscarUsuarioLogado()
        );
    }
}
