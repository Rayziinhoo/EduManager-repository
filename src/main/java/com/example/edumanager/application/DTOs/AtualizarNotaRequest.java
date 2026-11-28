
package com.example.edumanager.application.DTOs;

import java.util.Date;

public record AtualizarNotaRequest(
        Double valor,
        EnumStatusTipoAvaliacao tipoAvaliacao,
        Date dataAvaliacao
) {
}
