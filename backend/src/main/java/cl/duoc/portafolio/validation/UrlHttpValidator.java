package cl.duoc.portafolio.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;

public class UrlHttpValidator implements ConstraintValidator<UrlHttp, String> {

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext ctx) {
        return valor == null || valor.isBlank() || esUrlHttp(valor);
    }

    public static boolean esUrlHttp(String valor) {
        String v = valor.trim();
        // Sin espacios ni caracteres de control (evita trucos como "java\tscript:")
        if (v.chars().anyMatch(c -> c <= 0x20 || c == 0x7f)) return false;
        try {
            URI uri = new URI(v);
            String esquema = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
            return (esquema.equals("http") || esquema.equals("https"))
                    && uri.getHost() != null && !uri.getHost().isBlank()
                    && uri.getRawUserInfo() == null;
        } catch (URISyntaxException e) {
            return false;
        }
    }
}
