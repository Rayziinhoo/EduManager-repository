
package com.example.edumanager.application.services;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.example.edumanager.application.DTOs.EnumStatusUsuario;
import com.example.edumanager.application.DTOs.UsuarioLogado;
import com.example.edumanager.domain.entities.Token;
import com.example.edumanager.domain.entities.Usuario;
import com.example.edumanager.domain.repository.TokenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@Transactional
public class TokenService {

    @Value("${spring.secretkey}")
    private String secret;

    @Value("${spring.tempo_expiracao}")
    private Long tempo;

    private static final String EMISSOR = "EduManager";

    @Autowired
    private TokenRepository tokenRepository;

    public String gerarToken(Usuario usuario) {

        Algorithm algorithm = Algorithm.HMAC256(secret);

        String token = JWT.create()
                .withIssuer(EMISSOR)
                .withSubject(usuario.getId().toString())
                .withJWTId(UUID.randomUUID().toString())
                .withExpiresAt(gerarDataExpiracao())
                .sign(algorithm);

        tokenRepository.save(
                new Token(token, usuario)
        );

        return token;
    }

    @Transactional(readOnly = true)
    public UsuarioLogado verificarToken(String token) {

        Algorithm algorithm = Algorithm.HMAC256(secret);

        var verificador = JWT.require(algorithm)
                .withIssuer(EMISSOR)
                .build();

        var tokenDecodificado = verificador.verify(token);

        var tokenBanco = tokenRepository
                .findTokenByToken(token)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Token invalido!"
                        )
                );

        Usuario usuario = tokenBanco.getUsuario();

        if (usuario == null
                || usuario.getStatus()
                != EnumStatusUsuario.ATIVO
                || !usuario.getId().toString().equals(
                tokenDecodificado.getSubject()
        )) {

            throw new IllegalArgumentException(
                    "Usuario sem permissao!"
            );
        }

        return new UsuarioLogado(usuario);
    }

    private Instant gerarDataExpiracao() {

        return Instant.now()
                .plus(tempo, ChronoUnit.MINUTES);
    }
}
