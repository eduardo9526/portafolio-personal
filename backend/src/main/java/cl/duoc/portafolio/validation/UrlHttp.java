package cl.duoc.portafolio.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * El valor debe ser una URL absoluta http:// o https:// (con host).
 * Rechaza javascript:, data:, file:, rutas relativas, etc. Vacío o null se acepta (campo opcional).
 */
@Documented
@Constraint(validatedBy = UrlHttpValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface UrlHttp {
    String message() default "debe ser una URL que empiece con http:// o https://";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
