/**
 * Orden de la agenda del médico: primero lo que tiene por delante.
 *
 * La API devuelve las citas de la más lejana a la más antigua, así que al abrir la
 * agenda salía arriba la del mes que viene y la de hoy quedaba perdida en medio.
 */

/**
 * Separa las citas en dos grupos: las de hoy en adelante, de la más cercana a la más
 * lejana, y las de días anteriores, de la más reciente a la más antigua.
 * Una cita de esta mañana sigue contando como de hoy aunque ya haya pasado la hora.
 */
export function agruparAgenda(citas, ahora = new Date()) {
    const inicioDeHoy = new Date(ahora);
    inicioDeHoy.setHours(0, 0, 0, 0);

    const instante = (cita) => new Date(cita.fechaHora).getTime();
    const esPasada = (cita) => instante(cita) < inicioDeHoy.getTime();

    return {
        proximas: citas.filter((c) => !esPasada(c)).sort((a, b) => instante(a) - instante(b)),
        anteriores: citas.filter(esPasada).sort((a, b) => instante(b) - instante(a))
    };
}
