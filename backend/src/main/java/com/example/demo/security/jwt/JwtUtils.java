package com.example.demo.security.jwt;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import com.example.demo.security.services.UserDetailsImpl;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtils {

    @Value("${scholarstream.app.jwtSecret}")
    private String jwtSecret;

    @Value("${scholarstream.app.jwtExpirationMs}")
    private int jwtExpirationMs;

    // ==========================================
    // CREATE SIGNING KEY
    // ==========================================

    private Key key() {

        byte[] keyBytes;

        try {
            // If secret is Base64 encoded, use it
            keyBytes = Decoders.BASE64.decode(jwtSecret);
        } catch (Exception exception) {
            // Otherwise use normal UTF-8 bytes
            keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        }

        return Keys.hmacShaKeyFor(keyBytes);
    }

    // ==========================================
    // GENERATE JWT
    // ==========================================

    public String generateJwtToken(
            Authentication authentication
    ) {

        UserDetailsImpl userPrincipal =
                (UserDetailsImpl) authentication.getPrincipal();

        Date now =
                new Date();

        Date expiryDate =
                new Date(
                        now.getTime()
                                + jwtExpirationMs
                );

        return Jwts.builder()
                .setSubject(
                        userPrincipal.getUsername()
                )
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(
                        key(),
                        SignatureAlgorithm.HS256
                )
                .compact();
    }

    // ==========================================
    // GET USERNAME FROM JWT
    // ==========================================

    public String getUserNameFromJwtToken(
            String token
    ) {

        return Jwts
                .parserBuilder()
                .setSigningKey(
                        key()
                )
                .build()
                .parseClaimsJws(
                        token
                )
                .getBody()
                .getSubject();
    }

    // ==========================================
    // VALIDATE JWT
    // ==========================================

    public boolean validateJwtToken(
            String token
    ) {

        try {

            Jwts
                    .parserBuilder()
                    .setSigningKey(
                            key()
                    )
                    .build()
                    .parseClaimsJws(
                            token
                    );

            return true;

        } catch (ExpiredJwtException e) {

            System.out.println(
                    "JWT expired: "
                            + e.getMessage()
            );

        } catch (UnsupportedJwtException e) {

            System.out.println(
                    "JWT unsupported: "
                            + e.getMessage()
            );

        } catch (MalformedJwtException e) {

            System.out.println(
                    "JWT malformed: "
                            + e.getMessage()
            );

        } catch (IllegalArgumentException e) {

            System.out.println(
                    "JWT is empty or invalid: "
                            + e.getMessage()
            );

        } catch (JwtException e) {

            System.out.println(
                    "JWT validation error: "
                            + e.getMessage()
            );

        } catch (Exception e) {

            System.out.println(
                    "Unexpected JWT error: "
                            + e.getMessage()
            );
        }

        return false;
    }
}