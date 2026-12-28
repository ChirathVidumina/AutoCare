package lk.autocare.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lk.autocare.auth.dto.LoginRequest;
import lk.autocare.auth.dto.LoginResponse;
import lk.autocare.auth.dto.UserProfile;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolderStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Session login. POST /api/auth/logout is handled by SecurityConfig, not here.
 * Register, forgot-password and reset-password are M1's endpoints in this same path.
 */
@Tag(name = "Auth", description = "Sign in, sign out and the current user")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final AuthService authService;
    private final SecurityContextHolderStrategy holder =
            SecurityContextHolder.getContextHolderStrategy();

    /** Makes Spring set the XSRF-TOKEN cookie. The React app calls this before login. */
    @GetMapping("/csrf")
    @Operation(summary = "Get a CSRF token (sets the XSRF-TOKEN cookie)")
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }

    @PostMapping("/login")
    @Operation(summary = "Sign in with email and password; starts a session")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest body,
            HttpServletRequest request,
            HttpServletResponse response) {
        // 1. Check email and password with BCrypt. Wrong -> BadCredentialsException -> 401
        Authentication auth =
                authenticationManager.authenticate(
                        UsernamePasswordAuthenticationToken.unauthenticated(
                                body.email(), body.password()));

        // 2. New session ID after login, so an old (maybe stolen) ID is useless
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }

        // 3. Keep the user in the session (JSESSIONID cookie, HttpOnly)
        SecurityContext context = holder.createEmptyContext();
        context.setAuthentication(auth);
        holder.setContext(context);
        securityContextRepository.saveContext(context, request, response);

        // 4. Remember when they signed in (shown on the Staff page)
        AppUserDetails principal = (AppUserDetails) auth.getPrincipal();
        authService.recordLogin(principal.getUserId());

        return new LoginResponse(authService.profile(principal.getUserId()));
    }

    @GetMapping("/me")
    @Operation(summary = "The signed-in user, or 401")
    public UserProfile me(@AuthenticationPrincipal AppUserDetails user) {
        return authService.profile(user.getUserId());
    }
}
