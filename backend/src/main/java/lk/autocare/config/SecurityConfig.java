package lk.autocare.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;

/**
 * Session login (JSESSIONID cookie), CSRF for the React app, roles, and JSON 401/403.
 * No JWT (mentor's rule). Spring Security 7: lambda style only, no .and(), no antMatchers.
 */
@Configuration
@EnableMethodSecurity // allows @PreAuthorize on controllers and services
public class SecurityConfig {

    @Bean
    SecurityFilterChain apiSecurity(
            HttpSecurity http,
            SecurityContextRepository contextRepository,
            JsonSecurityHandlers jsonHandlers)
            throws Exception {
        http
                // Token in the XSRF-TOKEN cookie; the React app sends it back as X-XSRF-TOKEN
                .csrf(csrf -> csrf.spa())
                .securityContext(ctx -> ctx.securityContextRepository(contextRepository))
                .authorizeHttpRequests(auth -> auth
                        // Public
                        .requestMatchers(HttpMethod.GET, "/api/auth/csrf").permitAll()
                        .requestMatchers(HttpMethod.POST,
                                "/api/auth/login",
                                "/api/auth/register", // M1
                                "/api/auth/forgot-password", // M1
                                "/api/auth/reset-password", // M1
                                "/api/auth/invite/check", // M2-15 set-password page
                                "/api/auth/invite/accept") // M2-15
                        .permitAll()
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**")
                        .permitAll()
                        .requestMatchers("/error").permitAll()
                        // Any signed-in account, customers too
                        .requestMatchers("/api/auth/me").authenticated()
                        // Staff and the customer portal (M4-01)
                        .requestMatchers(HttpMethod.GET, "/api/bookings/availability")
                        .hasAnyRole("ADMIN", "STAFF", "CUSTOMER")
                        // Admin only
                        .requestMatchers("/api/users/**").hasRole("ADMIN")
                        // The admin panel: admin and staff
                        .requestMatchers("/api/**").hasAnyRole("ADMIN", "STAFF")
                        .anyRequest().denyAll())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(jsonHandlers) // 401 JSON
                        .accessDeniedHandler(jsonHandlers)) // 403 JSON
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .deleteCookies("JSESSIONID")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler()));
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(); // strength 10, matches Member A's seed hashes
    }

    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }
}
