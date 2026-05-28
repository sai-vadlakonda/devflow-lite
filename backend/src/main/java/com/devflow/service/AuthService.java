package com.devflow.service;

import com.devflow.dto.request.AuthRequest;
import com.devflow.dto.response.AuthResponse;
import com.devflow.entity.User;
import com.devflow.exception.BadRequestException;
import com.devflow.repository.UserRepository;
import com.devflow.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * AuthService – handles user registration and login.
 *
 * Login Flow:
 *  1. Frontend sends POST /api/auth/login with { username, password }
 *  2. AuthService.login() calls AuthenticationManager.authenticate()
 *  3. Spring Security verifies BCrypt password via UserDetailsService
 *  4. On success → JwtUtils.generateToken() creates a signed JWT
 *  5. JWT returned to frontend in LoginResponse
 *  6. Frontend stores JWT in localStorage
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    /**
     * Register a new user.
     * Validates uniqueness of username and email before saving.
     */
    @Transactional
    public AuthResponse.RegisterResponse register(AuthRequest.Register request) {

        // Check if username already exists
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username '" + request.getUsername() + "' is already taken");
        }

        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email '" + request.getEmail() + "' is already registered");
        }

        // Build and save new user entity
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .fullName(request.getFullName())
                .password(passwordEncoder.encode(request.getPassword())) // BCrypt hash
                .role(request.getRole())
                .active(true)
                .build();

        User savedUser = userRepository.save(user);
        log.info("New user registered: {} with role {}", savedUser.getUsername(), savedUser.getRole());

        return AuthResponse.RegisterResponse.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .role(savedUser.getRole())
                .message("User registered successfully")
                .build();
    }

    /**
     * Authenticate a user and return a JWT token.
     */
    @Transactional(readOnly = true)
    public AuthResponse.LoginResponse login(AuthRequest.Login request) {

        // Spring Security handles password verification
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        // Set auth in SecurityContext (important for downstream processing)
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate JWT token
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String jwt = jwtUtils.generateToken(userDetails);

        // Load full user for response
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow();

        log.info("User logged in: {}", user.getUsername());

        return AuthResponse.LoginResponse.builder()
                .token(jwt)
                .type("Bearer")
                .userId(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
