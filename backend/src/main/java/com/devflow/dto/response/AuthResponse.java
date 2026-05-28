package com.devflow.dto.response;

import com.devflow.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTOs for authentication endpoints.
 * These are what the backend sends back to the frontend.
 */
public class AuthResponse {

    /**
     * Returned on successful login.
     * Frontend stores the JWT token in localStorage.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginResponse {
        private String token;
        private String type;       // always "Bearer"
        private Long userId;
        private String username;
        private String fullName;
        private String email;
        private Role role;
    }

    /**
     * Returned on successful registration.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterResponse {
        private Long id;
        private String username;
        private String email;
        private String fullName;
        private Role role;
        private String message;
    }
}
