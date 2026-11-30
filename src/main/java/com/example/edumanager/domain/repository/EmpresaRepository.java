
package com.example.edumanager.domain.repository;

import com.example.edumanager.domain.entities.Empresa;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmpresaRepository
        extends JpaRepository<Empresa, Long> {

    boolean existsByCnpj(String cnpj);

    boolean existsByCnpjAndIdNot(
            String cnpj,
            Long id
    );
}
