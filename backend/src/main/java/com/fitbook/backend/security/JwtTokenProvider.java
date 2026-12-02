package com.fitbook.backend.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.Key;
import java.security.SecureRandom;
import java.util.Date;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Component
public class JwtTokenProvider {

    private static final Logger LOGGER = LoggerFactory.getLogger(JwtTokenProvider.class);

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-milliseconds}")
    private long jwtExpirationDate;

    @Value("${app.jwt.allow-ephemeral:true}")
    private boolean allowEphemeralSecret;

    @jakarta.annotation.PostConstruct
    void initializeSecret() {
        if (jwtSecret == null || jwtSecret.isBlank()) {
            if (!allowEphemeralSecret) {
                throw new IllegalStateException("JWT_SECRET debe configurarse fuera del entorno local.");
            }
            byte[] generatedSecret = new byte[32];
            new SecureRandom().nextBytes(generatedSecret);
            jwtSecret = Base64.getEncoder().encodeToString(generatedSecret);
            LOGGER.warn("JWT_SECRET no está configurado; se usa una clave efímera local. "
                    + "Configura JWT_SECRET para conservar sesiones entre reinicios.");
        }
        if (jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET debe contener al menos 32 bytes.");
        }
        if (jwtExpirationDate <= 0) {
            throw new IllegalStateException("JWT_EXPIRATION_MS debe ser mayor que cero.");
        }
    }

    public String generateToken(Authentication authentication) {
        String username = authentication.getName();
        Date currentDate = new Date();
        Date expireDate = new Date(currentDate.getTime() + jwtExpirationDate);

        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(expireDate)
                .signWith(key()) // firma con la clave secreta
                .compact(); //cadena
    }

    private Key key() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String getUsername(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key())
                .build()
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(key())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}