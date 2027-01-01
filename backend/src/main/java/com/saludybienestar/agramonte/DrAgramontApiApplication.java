package com.saludybienestar.agramonte;

import com.saludybienestar.agramonte.config.AgendaProperties;
import com.saludybienestar.agramonte.config.MedicoCuentaProperties;
import com.saludybienestar.agramonte.config.RateLimitProperties;
import com.saludybienestar.agramonte.config.TelegramProperties;
import com.saludybienestar.agramonte.config.TwilioProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.TimeZone;

// La auditoría JPA se habilita en JpaAuditingConfig (separada para no romper @WebMvcTest).
@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties({TwilioProperties.class, TelegramProperties.class, MedicoCuentaProperties.class,
        AgendaProperties.class, RateLimitProperties.class})
public class DrAgramontApiApplication {

    static final String ZONA_DE_LA_CONSULTA = "Europe/Madrid";

    public static void main(String[] args) {
        fijarHoraDeLaConsulta();
        SpringApplication.run(DrAgramontApiApplication.class, args);
    }

    /**
     * Las citas se guardan con la hora de Palma y sin zona, pero un contenedor arranca en
     * UTC. Sin esto, «ahora» va una o dos horas por detrás: se ofrecerían huecos ya pasados
     * y el recordatorio saldría tarde. Se hace antes de arrancar Spring para que también lo
     * respeten las validaciones {@code @Future} y las tareas programadas.
     */
    static void fijarHoraDeLaConsulta() {
        TimeZone.setDefault(TimeZone.getTimeZone(ZONA_DE_LA_CONSULTA));
    }
}
