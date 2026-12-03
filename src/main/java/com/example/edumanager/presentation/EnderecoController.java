
package com.example.edumanager.presentation;

import com.example.edumanager.application.DTOs.EnderecoResponse;
import com.example.edumanager.application.services.EnderecoService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/endereco")
public class EnderecoController {

    private final EnderecoService enderecoService;

    public EnderecoController(
            EnderecoService enderecoService
    ) {

        this.enderecoService = enderecoService;
    }

    @GetMapping("/{cep}")
    public ResponseEntity<EnderecoResponse> buscarEndereco(

            @PathVariable("cep") String cep

    ) {

        return ResponseEntity.ok(

                enderecoService.BuscarEndereco(cep)

        );
    }
}
