
package com.example.edumanager.infra.external;

import com.example.edumanager.domain.interfaces.IViaCepExternalRepository;
import com.example.edumanager.domain.valueobjects.Endereco;
import com.example.edumanager.infra.dto.ViaCepResponse;

import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Optional;

@Component
public class ViaCepExternalRepository
        implements IViaCepExternalRepository {

    private final HttpClient httpClient =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

    private final ObjectMapper objectMapper =
            new ObjectMapper();

    @Override
    public Optional<Endereco> buscarEnderecoViaCepPorCep(
            String cep
    ) {

        var url = "https://viacep.com.br/ws/"
                + cep
                + "/json/";

        try {

            HttpRequest request = HttpRequest.newBuilder()

                    .uri(URI.create(url))

                    .timeout(Duration.ofSeconds(10))

                    .GET()

                    .build();

            HttpResponse<String> response = httpClient.send(

                    request,

                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {

                throw new FalhaConsultaException(
                        "Erro ao consultar o ViaCEP!"
                );
            }

            ViaCepResponse viaCepResponse =
                    objectMapper.readValue(

                            response.body(),

                            ViaCepResponse.class
                    );

            if (viaCepResponse == null) {

                throw new FalhaConsultaException(
                        "Resposta vazia do ViaCEP!"
                );
            }

            if (Boolean.TRUE.equals(
                    viaCepResponse.getErro()
            )) {

                return Optional.empty();
            }

            if (viaCepResponse.getCep() == null ||
                    viaCepResponse.getLocalidade() == null ||
                    viaCepResponse.getUf() == null) {

                throw new FalhaConsultaException(
                        "Resposta inválida do ViaCEP!"
                );
            }

            Endereco endereco = new Endereco(

                    viaCepResponse.getCep(),

                    viaCepResponse.getLogradouro(),

                    viaCepResponse.getBairro(),

                    viaCepResponse.getLocalidade(),

                    viaCepResponse.getUf()
            );

            return Optional.of(endereco);

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw new FalhaConsultaException(
                    "Consulta de CEP interrompida!",
                    e
            );

        } catch (IOException e) {

            throw new FalhaConsultaException(
                    "Não foi possível consultar o ViaCEP!",
                    e
            );
        }
    }
}
