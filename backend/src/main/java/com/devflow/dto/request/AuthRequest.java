package com.devflow.dto.request;

import com.devflow.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTOs for authentication endpoints.
 * These are what the frontend sends in the request body.
 */
public class AuthRequest {

    /**
     * Registration request payload.
     * All fields validated with Jakarta Bean Validation.
     */
    @Data
    public static class Register {

        @NotBlank(message = "Username is required")
        @Size(min = 3, max = 80, message = "Username must be 3–80 characters")
        private String username;

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 50, message = "Full name must be 2–50 characters")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String password;

        @NotNull(message = "Role is required")
        private Role role;
    }

    /**
     * Login request payload.
     */
    @Data
    public static class Login {

        @NotBlank(message = "Username is required")
        private String username;

        @NotBlank(message = "Password is required")
        private String password;
    }
}
