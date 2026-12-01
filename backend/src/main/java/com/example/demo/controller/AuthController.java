package com.example.demo.controller;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.JwtResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.MessageResponse;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.model.User;
import com.example.demo.model.User.ERole;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.jwt.JwtUtils;
import com.example.demo.security.services.UserDetailsImpl;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtUtils jwtUtils;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public AuthController(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtUtils jwtUtils
    ) {

        this.authenticationManager = authenticationManager;

        this.userRepository = userRepository;

        this.passwordEncoder = passwordEncoder;

        this.jwtUtils = jwtUtils;
    }


    // ==========================================
    // LOGIN
    //
    // POST /api/auth/login
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid
            @RequestBody
            LoginRequest loginRequest
    ) {

        try {

            String username =
                    loginRequest
                            .getUsername()
                            .trim();


            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    username,
                                    loginRequest.getPassword()
                            )
                    );


            SecurityContextHolder
                    .getContext()
                    .setAuthentication(
                            authentication
                    );


            String jwt =
                    jwtUtils.generateJwtToken(
                            authentication
                    );


            UserDetailsImpl userDetails =
                    (UserDetailsImpl)
                            authentication.getPrincipal();


            List<String> roles =
                    userDetails
                            .getAuthorities()
                            .stream()
                            .map(
                                    authority ->
                                            authority.getAuthority()
                            )
                            .toList();


            JwtResponse response =
                    new JwtResponse(
                            jwt,
                            userDetails.getId(),
                            userDetails.getUsername(),
                            userDetails.getEmail(),
                            roles
                    );


            return ResponseEntity.ok(
                    response
            );


        } catch (AuthenticationException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(
                            new MessageResponse(
                                    "Invalid username or password."
                            )
                    );
        }
    }


    // ==========================================
    // REGISTER
    //
    // POST /api/auth/register
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<MessageResponse> register(
            @Valid
            @RequestBody
            RegisterRequest request
    ) {

        String username =
                request
                        .getUsername()
                        .trim();


        String email =
                request
                        .getEmail()
                        .trim()
                        .toLowerCase(
                                Locale.ROOT
                        );


        String fullName =
                request
                        .getFullName()
                        .trim();


        // ======================================
        // DUPLICATE USERNAME
        // ======================================

        if (userRepository.existsByUsername(
                username
        )) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            new MessageResponse(
                                    "Error: Username is already taken!"
                            )
                    );
        }


        // ======================================
        // DUPLICATE EMAIL
        // ======================================

        if (userRepository.existsByEmail(
                email
        )) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            new MessageResponse(
                                    "Error: Email is already in use!"
                            )
                    );
        }


        // ======================================
        // CREATE USER
        // ======================================

        User user =
                new User();


        user.setUsername(
                username
        );


        user.setEmail(
                email
        );


        user.setFullName(
                fullName
        );


        // Never store raw password.

        user.setPassword(
                passwordEncoder.encode(
                        request.getPassword()
                )
        );


        user.setRole(
                resolveRole(
                        request.getRole()
                )
        );


        userRepository.save(
                user
        );


        return ResponseEntity.ok(
                new MessageResponse(
                        "User registered successfully!"
                )
        );
    }


    // ==========================================
    // CONVERT FRONTEND ROLE INTO ENUM
    //
    // Accepts:
    //
    // USER
    // AUTHOR
    // REVIEWER
    // ADMIN
    //
    // Also accepts:
    //
    // ROLE_USER
    // ROLE_AUTHOR
    // ROLE_REVIEWER
    // ROLE_ADMIN
    // ==========================================

    private ERole resolveRole(
            String requestedRole
    ) {

        if (requestedRole == null
                || requestedRole.isBlank()) {

            return ERole.ROLE_USER;
        }


        String role =
                requestedRole
                        .trim()
                        .toUpperCase(
                                Locale.ROOT
                        );


        return switch (role) {

            case "AUTHOR",
                 "ROLE_AUTHOR" ->
                    ERole.ROLE_AUTHOR;


            case "REVIEWER",
                 "ROLE_REVIEWER" ->
                    ERole.ROLE_REVIEWER;


            case "ADMIN",
                 "ROLE_ADMIN" ->
                    ERole.ROLE_ADMIN;


            case "USER",
                 "ROLE_USER" ->
                    ERole.ROLE_USER;


            default ->
                    ERole.ROLE_USER;
        };
    }
}