# Auto Care API (backend)

Spring Boot 4 backend for the Auto Care admin panel. Java 21, PostgreSQL 17, Flyway, session-based Spring Security.

## Run it

```bash
cd backend
docker compose up -d            # PostgreSQL 17 on port 5432
./mvnw spring-boot:run          # http://localhost:8080 (profile: dev)
```

- The dev profile runs every migration and the sample data in `db/seed`.
- Dev accounts (password `ChangeMe@2026`): `admin@autocare.lk` (ADMIN), `staff@autocare.lk` (STAFF), `cashier@autocare.lk` (STAFF), `amila.r@gmail.com` (CUSTOMER).
- Swagger: http://localhost:8080/swagger-ui.html
- Tests: `./mvnw verify` (Docker must be running; Testcontainers starts PostgreSQL 17).
- Port 5432 already in use? Run `export DB_PORT=5433 DB_URL=jdbc:postgresql://localhost:5433/autocare` before both commands.
- Start from scratch: `docker compose down -v` then `docker compose up -d`.

## Folders

```
lk.autocare
  common/audit       AuditableEntity, auditor, JPA auditing           (Member A)
  common/id          CodeType, CodeGenerator (CUS-0001 ...)            (Member A)
  common/paging      PageResponse, PageRequests                         (Member A)
  common/settings    CentreSettings: VAT rate, service charge           (Member A)
  common/error       ApiErrorResponse, GlobalExceptionHandler           (Member B)
  common/web         TraceIdFilter                                      (Member B)
  config, auth, user     security, login, users API                     (Member B)
  customer, vehicle, jobcard, dashboard                                 (M2)
  catalogue                                                             (M3)
  booking, billing                                                      (M4)
  inventory, staff                                                      (M5)
  support, notification                                                 (M1)
```

Each module: `controller -> service -> repository`, with `dto/` records at the controller. Entities never leave the service layer.

## Flyway rules

| Versions | Owner | Contents |
|---|---|---|
| V001–V099 | Shared base | Roles, users, sequences, settings, every EER table, views |
| V100–V199 | M1 | Auth, support, notifications changes |
| V200–V299 | M2 | Customers, vehicles, job cards changes |
| V300–V399 | M3 | Catalogue and reviews changes |
| V400–V499 | M4 | Bookings and billing changes |
| V500–V599 | M5 | Inventory and staff changes |
| `db/seed/R__dev_seed.sql` | Shared base | Sample data (dev and test only) |

- Never edit a file that is already on `develop`. Add a new one in your range.
- Every business table has `created_by`, `created_at`, `updated_by`, `updated_at`, `is_deleted`.
- Money `NUMERIC(12,2)`, times `TIMESTAMPTZ`, status values `VARCHAR` + `CHECK`.

 ## SQL to Java types (Hibernate runs `ddl-auto: validate`)

| SQL | Java | Note |
|---|---|---|
| `VARCHAR(n)`, `TEXT` | `String` | `@Column(length = n)` |
| `SMALLINT` | `Short` | Not `Integer`, or validation fails |
| `INTEGER` | `Integer` | |
| `NUMERIC(12,2)` | `BigDecimal` | `@Column(precision = 12, scale = 2)`; never `double` |
| `BOOLEAN` | `boolean` | |
| `DATE` | `LocalDate` | |
| `TIME` | `LocalTime` | |
| `TIMESTAMPTZ` | `Instant` | |
| `VARCHAR` + `CHECK (... IN ...)` | `enum` | `@Enumerated(EnumType.STRING)` |

## Add a module (copy the users slice)

1. Entity extends `AuditableEntity`, has `@SQLRestriction("is_deleted = false")`, and gets its ID from `codeGenerator.next(CodeType.X)`.
2. Repository extends `JpaRepository<Entity, String>`.
3. Service: business rules, `@Transactional`, throws `NotFoundException`, `ConflictException` or `BusinessRuleException`.
4. Controller under `/api/<module>/...`, returns DTO records and `PageResponse` for lists.
5. Tests: a Mockito unit test for the service and a `@SpringBootTest` + MockMvc test with `@ActiveProfiles("test")` and `@Import(TestcontainersConfiguration.class)`.

## API conventions

- Paths: `/api/<module>/<plural-noun>`, for example `/api/operations/customers` (matches the frontend services).
- Actions: `POST /api/operations/job-cards/{id}/complete`, `PATCH .../{id}/archive`.
- JSON camelCase; IDs are strings; enums UPPER_SNAKE (`WALK_IN`, `IN_PROGRESS`).
- Pages start at 1: `?page=1&size=10`; lists return `PageResponse`.
- Errors always return `{ status, message, data, traceId, timestamp }`.
- VAT and service charge come from `CentreSettingsService`, never typed in code.

## Security and sign-in (Member B)

- **Session login, no JWT.** `POST /api/auth/login` checks the BCrypt password and stores the user in the HTTP session; the browser gets an HttpOnly `JSESSIONID` cookie. `GET /api/auth/me` returns the signed-in user; `POST /api/auth/logout` ends the session.
- **Dev accounts** come from `R__dev_seed.sql`: `admin@autocare.lk` (ADMIN), `staff@autocare.lk` and `cashier@autocare.lk` (STAFF), `amila.r@gmail.com` (CUSTOMER). Password: `ChangeMe@2026`.
- **CSRF.** Every POST, PUT, PATCH and DELETE needs the `X-XSRF-TOKEN` header. The React `apiClient` adds it from the `XSRF-TOKEN` cookie. In Postman, call `GET /api/auth/csrf` first and copy the cookie value into the header. In tests, add `.with(csrf())`.
- **Who can call what** (`config/SecurityConfig`): `/api/users/**` ADMIN only; every other `/api/**` path ADMIN or STAFF; customers can only call `/api/auth/me` and `GET /api/bookings/availability` for now.
- **Finer rules** go on the service or controller method:
  - `@PreAuthorize("hasRole('ADMIN')")` for admin-only actions.
  - `@PreAuthorize("hasAuthority('CUSTOMER_EDIT_REGISTERED')")` for a permission from `role_permission` (V001).
- **The signed-in user in a controller:** `@AuthenticationPrincipal AppUserDetails me` gives `me.getUserId()`, `me.getFullName()` and `me.getRoleId()`.
- **New login accounts** (M5 add staff, M1 customer sign-up): call `userService.createLocalAccount(email, rawPassword, UserType.STAFF, "STAFF")` inside your `@Transactional` method, then insert your own `staff` or `registered_customer` row with the returned `USR-` ID.
- **Errors:** throw `NotFoundException` (404), `ConflictException` (409) or `BusinessRuleException` (422) with a message the user can read. `GlobalExceptionHandler` turns them into the standard JSON. Validation errors come back as `data: { field: message }`.
- **Trace ID:** every response has an `X-Trace-Id` header; the same ID is in the error JSON and in each log line, so a failed request can be found in the log.
- **Swagger:** http://localhost:8080/swagger-ui.html (sign in through the React app first, in the same browser).
