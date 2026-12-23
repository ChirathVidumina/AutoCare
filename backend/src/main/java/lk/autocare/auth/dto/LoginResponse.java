package lk.autocare.auth.dto;

/** The frontend expects { user: UserProfile } from login. */
public record LoginResponse(UserProfile user) {}
