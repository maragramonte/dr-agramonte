package com.saludybienestar.agramonte;

import com.saludybienestar.agramonte.dto.request.CrearCitaRequest;
import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.TimeZone;

import static org.assertj.core.api.Assertions.assertThat;

class DrAgramontApiApplicationTest {

    private TimeZone zonaOriginal;

    @BeforeEach
    void arrancarComoElContenedor() {
        zonaOriginal = TimeZone.getDefault();
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
    }

    @AfterEach
    void restaurarZona() {
        TimeZone.setDefault(zonaOriginal);
    }

    @Test
    @DisplayName("En un servidor en UTC, una cita de hace media hora en Palma no cuenta como futura")
    void usaLaHoraDeLaConsulta() {
        DrAgramontApiApplication.fijarHoraDeLaConsulta();

        LocalDateTime haceMediaHoraEnPalma = LocalDateTime.now(ZoneId.of("Europe/Madrid")).minusMinutes(30);
        assertThat(esFutura(haceMediaHoraEnPalma)).isFalse();
        assertThat(esFutura(haceMediaHoraEnPalma.plusHours(1))).isTrue();
    }

    /** Lo decide {@code @Future}, que es lo primero que valida una reserva. */
    private static boolean esFutura(LocalDateTime fechaHora) {
        CrearCitaRequest cita = new CrearCitaRequest();
        cita.setFechaHora(fechaHora);
        try (ValidatorFactory fabrica = Validation.buildDefaultValidatorFactory()) {
            return fabrica.getValidator().validateProperty(cita, "fechaHora").isEmpty();
        }
    }
}
