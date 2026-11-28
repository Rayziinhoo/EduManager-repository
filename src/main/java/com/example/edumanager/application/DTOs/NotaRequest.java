
package com.example.edumanager.application.DTOs;

import java.util.Date;

public record NotaRequest(
        Long matricula_id,
        Double valor,
        EnumStatusTipoAvaliacao tipoAvaliacao,
        Date dataAvaliacao
) {
}
