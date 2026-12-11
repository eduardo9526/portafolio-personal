package cl.duoc.portafolio.controller;

import cl.duoc.portafolio.dto.AuthResponse;
import cl.duoc.portafolio.dto.LoginRequest;
import cl.duoc.portafolio.dto.RegisterRequest;
import cl.duoc.portafolio.dto.UsuarioDTO;
import cl.duoc.portafolio.security.SesionJwt;
import cl.duoc.portafolio.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "1. Autenticación", description = "Login, registro y perfil con JWT")
public class AuthController {
    private final AuthService service;

    public AuthController(AuthService service) { this.service = service; }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión y obtener token JWT",
            description = "Prueba con admin/1234 (ADMIN) o user/1234 (USER). Copia el token y úsalo en el botón Authorize.")
    @ApiResponse(responseCode = "200", description = "Login correcto, devuelve el token")
    @ApiResponse(responseCode = "401", description = "Usuario o contraseña incorrectos")
    @ApiResponse(responseCode = "429", description = "Demasiados intentos fallidos: espera unos minutos")
    public AuthResponse login(@Valid @RequestBody LoginRequest req, HttpServletRequest request) {
        return service.login(req, request.getRemoteAddr());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar un usuario nuevo (siempre con rol USER)")
    @ApiResponse(responseCode = "201", description = "Usuario creado, devuelve el token")
    @ApiResponse(responseCode = "409", description = "El usuario ya existe")
    @ApiResponse(responseCode = "429", description = "Demasiados registros desde la misma IP")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req, HttpServletRequest request) {
        return service.registrar(req, request.getRemoteAddr());
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar el token JWT (requiere un token aún vigente)",
            description = "Devuelve un token nuevo con una nueva fecha de expiración. El frontend lo llama automáticamente antes de que el token venza. "
                    + "La sesión no se puede renovar más allá de 8 horas desde el login original.")
    @ApiResponse(responseCode = "200", description = "Token renovado")
    @ApiResponse(responseCode = "401", description = "Token faltante, inválido, expirado o sesión demasiado antigua")
    public AuthResponse refresh(Authentication auth) {
        SesionJwt sesion = auth.getDetails() instanceof SesionJwt s ? s : null;
        return service.renovar(auth.getName(), sesion);
    }

    @GetMapping("/me")
    @Operation(summary = "Datos del usuario autenticado (requiere token)")
    @ApiResponse(responseCode = "401", description = "Sin token, token inválido o expirado")
    public UsuarioDTO me(Principal principal) {
        return service.perfil(principal.getName());
    }
}
