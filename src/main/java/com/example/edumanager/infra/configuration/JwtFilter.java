
package com.example.edumanager.infra.configuration;

import com.example.edumanager.application.services.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsUtils;
import org.springframework.web.filter.OncePerRequestFilter;


import java.io.IOException;

@Component
public class JwtFilter extends OncePerRequestFilter {

    @Autowired
    private TokenService tokenService;

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request
    ) {

        String uri = request.getServletPath();

        return CorsUtils.isPreFlightRequest(request)
                || ("POST".equals(request.getMethod())
                && ("/auth/login".equals(uri)
                || "/usuarios/admin".equals(uri))
        /*||(uri.startsWith("/")) - esse serve para desabilitar a segurança*/);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader =
                request.getHeader("Authorization");

        if (authHeader == null) {

            filterChain.doFilter(request, response);
            return;
        }

        if (!authHeader.startsWith("Bearer ")) {

            response.setStatus(
                    HttpServletResponse.SC_UNAUTHORIZED
            );
            return;
        }

        String token = authHeader.substring(7);

        try {

            var usuarioLogado =
                    tokenService.verificarToken(token);

            var autenticacao =
                    new UsernamePasswordAuthenticationToken(
                            usuarioLogado,
                            null,
                            usuarioLogado.authorities()
                    );

            var contexto =
                    SecurityContextHolder.createEmptyContext();

            contexto.setAuthentication(autenticacao);

            SecurityContextHolder.setContext(contexto);

        } catch (RuntimeException e) {

            SecurityContextHolder.clearContext();

            response.setStatus(
                    HttpServletResponse.SC_UNAUTHORIZED
            );

            return;
        }

        filterChain.doFilter(request, response);
    }
}
