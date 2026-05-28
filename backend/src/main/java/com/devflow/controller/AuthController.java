package com.devflow.controller;

import com.devflow.dto.request.AuthRequest;
import com.devflow.dto.response.AuthResponse;
import com.devflow.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * AuthController – handles registration and login.
 *
 * Routes are PUBLIC (no JWT required) – configured in SecurityConfig.
 *
 * POST /api/auth/register  → Register new user
 * POST /api/auth/login     → Login, returns JWT
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Register a new user (ADMIN or DEVELOPER).
     *
     * Request Body:
     * {
     *   "username": "john_dev",
     *   "fullName": "John Developer",
     *   "email": "john@example.com",
     *   "password": "secret123",
     *   "role": "DEVELOPER"
     * }
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse.RegisterResponse> register(
            @Valid @RequestBody AuthRequest.Register request) {
        AuthResponse.RegisterResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Login and receive a JWT token.
     *
     * Request Body:
     * {
     *   "username": "john_dev",
     *   "password": "secret123"
     * }
     *
     * Response:
     * {
     *   "token": "eyJhbGci...",
     *   "type": "Bearer",
     *   "userId": 1,
     *   "username": "john_dev",
     *   "role": "DEVELOPER"
     * }
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse.LoginResponse> login(
            @Valid @RequestBody AuthRequest.Login request) {
        AuthResponse.LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }
}
