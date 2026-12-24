package lk.autocare.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Body of POST /api/auth/login, the same shape the React authService already sends.
 * rememberMe is accepted but not used yet: the session lasts 2 hours (application.yml).
 */
public record LoginRequest(
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
        @NotBlank(message = "Password is required") String password,
        Boolean rememberMe) {}
