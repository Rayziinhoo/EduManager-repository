
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.LoginRequest;
import com.example.edumanager.application.services.UsuarioService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@Tag(name = "Autenticacao")
public class AuthController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request
    ) {

        var resultado = usuarioService
                .validarUsuarioAutenticadoRetornaToken(request);

        if (resultado == null) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Usuario ou senha invalidos!");
        }

        return ResponseEntity.ok(resultado);
    }
}
