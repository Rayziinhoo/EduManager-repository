
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.EnderecoResponse;
import com.example.edumanager.domain.interfaces.IViaCepExternalRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EnderecoService {

    private final IViaCepExternalRepository
            iViaCepExternalRepository;

    private final AcessoService acessoService;

    public EnderecoService(

            IViaCepExternalRepository
                    iViaCepExternalRepository,

            AcessoService acessoService

    ) {

        this.iViaCepExternalRepository =
                iViaCepExternalRepository;

        this.acessoService = acessoService;
    }

    public EnderecoResponse BuscarEndereco(String cep) {

        var administrador = acessoService.exigirAdmin();

        if (!acessoService.administradorGlobal(administrador)) {

            throw new ResponseStatusException(

                    HttpStatus.FORBIDDEN,

                    "Operação não autorizada!"
            );
        }

        if (cep == null ||
                !cep.matches("[0-9]{5}-?[0-9]{3}")) {

            throw new ResponseStatusException(

                    HttpStatus.BAD_REQUEST,

                    "Informe um CEP válido!"
            );
        }

        String cepNormalizado = cep.replace("-", "");

        try {

            var enderecoCompleto =
                    iViaCepExternalRepository
                            .buscarEnderecoViaCepPorCep(
                                    cepNormalizado
                            )
                            .orElseThrow(() ->
                                    new ResponseStatusException(

                                            HttpStatus.NOT_FOUND,

                                            "CEP não encontrado!"
                                    )
                            );

            return new EnderecoResponse(

                    enderecoCompleto.cep(),

                    enderecoCompleto.logradouro(),

                    enderecoCompleto.bairro(),

                    enderecoCompleto.cidade(),

                    enderecoCompleto.uf()
            );

        } catch (
                IViaCepExternalRepository
                        .FalhaConsultaException e
        ) {

            throw new ResponseStatusException(

                    HttpStatus.SERVICE_UNAVAILABLE,

                    "Serviço de CEP indisponível!",

                    e
            );
        }
    }
}
