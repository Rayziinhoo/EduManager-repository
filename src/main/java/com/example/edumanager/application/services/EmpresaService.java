
package com.example.edumanager.application.services;

import com.example.edumanager.application.DTOs.*;
import com.example.edumanager.domain.entities.Empresa;
import com.example.edumanager.domain.repository.EmpresaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class EmpresaService {

    @Autowired
    private EmpresaRepository empresaRepository;

    @Autowired
    private AcessoService acessoService;

    public List<EmpresaResponse> listarTodos() {

        var admin = acessoService.exigirAdmin();

        if (acessoService.administradorGlobal(admin)) {

            return empresaRepository.findAll()
                    .stream()
                    .map(EmpresaResponse::new)
                    .toList();
        }

        return List.of(
                new EmpresaResponse(admin.getEmpresa())
        );
    }

    public EmpresaResponse buscarPorId(Long id) {

        var admin = acessoService.exigirAdmin();

        Empresa empresaBanco = buscarEmpresa(id);

        acessoService.validarEmpresa(
                admin,
                empresaBanco
        );

        return new EmpresaResponse(empresaBanco);
    }

    public EmpresaResponse salvarEmpresa(
            EmpresaRequest request,
            Long id
    ) {

        var admin = acessoService.exigirAdmin();

        if (!acessoService.administradorGlobal(admin)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Operacao exclusiva do administrador global!"
            );
        }

        String cnpj = validarEmpresa(request);

        Empresa empresaBanco;

        if (id == null || id == 0L) {

            if (empresaRepository.existsByCnpj(cnpj)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "CNPJ ja cadastrado!"
                );
            }

            empresaBanco = new Empresa();

        } else {

            empresaBanco = buscarEmpresa(id);

            if (empresaRepository
                    .existsByCnpjAndIdNot(cnpj, id)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "CNPJ ja cadastrado em outra empresa!"
                );
            }
        }

        empresaBanco.setRazaoSocial(
                request.razaoSocial().trim()
        );

        empresaBanco.setNomeFantasia(
                request.nomeFantasia().trim()
        );

        empresaBanco.setCnpj(cnpj);

        empresaRepository.save(empresaBanco);

        return new EmpresaResponse(empresaBanco);
    }

    private Empresa buscarEmpresa(Long id) {

        return empresaRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Empresa nao encontrada!"
                        )
                );
    }

    private String validarEmpresa(
            EmpresaRequest request
    ) {

        if (request.razaoSocial() == null
                || request.razaoSocial().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Razao social obrigatoria!"
            );
        }

        if (request.nomeFantasia() == null
                || request.nomeFantasia().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nome fantasia obrigatorio!"
            );
        }

        if (request.cnpj() == null
                || request.cnpj().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "CNPJ obrigatorio!"
            );
        }

        String cnpj = request.cnpj()
                .replaceAll("[./\\s-]", "");

        if (!cnpj.matches("[0-9]{14}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "CNPJ deve conter 14 digitos!"
            );
        }

        return cnpj;
    }
}
