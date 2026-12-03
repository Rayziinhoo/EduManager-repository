package com.example.edumanager.domain.interfaces;

import com.example.edumanager.domain.valueobjects.Endereco;

import java.util.Optional;

public interface IViaCepExternalRepository {

    Optional<Endereco> buscarEnderecoViaCepPorCep(String cep);

    class FalhaConsultaException extends RuntimeException {

        public FalhaConsultaException(String mensagem) {

            super(mensagem);
        }

        public FalhaConsultaException(
                String mensagem,
                Throwable causa
        ) {

            super(mensagem, causa);
        }
    }
}