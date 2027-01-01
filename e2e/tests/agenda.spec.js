// Lo que ve el médico al abrir su agenda, y las citas ficticias de la demo.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { simularApi, MEDICO } from './api-simulada.js';

const DEMO_API = fileURLToPath(new URL('../../demo/demo-api.js', import.meta.url));

const cita = (citaId, fechaHora, estado = 'CONFIRMADA') => ({
    citaId, fechaHora, estado, motivo: 'Revisión', medicoNombre: MEDICO.nombre,
    pacienteNombre: `Paciente ${citaId}`, pacienteEmail: `p${citaId}@example.com`, pacienteTelefono: '600111222'
});

test('la agenda empieza por hoy y deja lo anterior al final', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-11T12:00:00+01:00'));
    await page.addInitScript(() => {
        localStorage.setItem('token', 'token-de-prueba');
        localStorage.setItem('rol', 'MEDICO');
    });
    // En el orden en que las manda el backend: de la más lejana a la más antigua.
    await simularApi(page, {
        agenda: [
            cita(5, '2027-01-28T10:00:00'),
            cita(4, '2027-01-12T09:00:00'),
            cita(3, '2027-01-11T09:30:00'), // hoy, ya pasada
            cita(2, '2027-01-08T10:00:00', 'COMPLETADA'),
            cita(1, '2026-12-14T10:00:00', 'CANCELADA')
        ]
    });
    await page.goto('/panel-pruebas.html');

    await expect(page.locator('#reservasBody tr > :first-child')).toHaveText([
        'Hoy y próximos días', '#3', '#4', '#5',
        'Días anteriores', '#2', '#1'
    ]);
    await expect(page.locator('#statTotal')).toHaveText('5');
    await expect(page.locator('#statConfirmadas')).toHaveText('3');
    await expect(page.locator('#statCanceladas')).toHaveText('1');
});

test('la demo no tiene citas en fin de semana', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-01T10:00:00+01:00'));
    await page.addInitScript({ path: DEMO_API });
    await page.goto('/index.html');

    const fechas = await page.evaluate(async () => {
        const acceso = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'dr.agramonte@example.com', password: 'Medico123!' })
        });
        const { token } = await acceso.json();
        const agenda = await fetch('/api/citas/agenda/reservas', { headers: { Authorization: `Bearer ${token}` } });
        return (await agenda.json()).map((c) => c.fechaHora);
    });

    expect(fechas.length).toBeGreaterThan(0);
    const enFinDeSemana = fechas.filter((f) => [0, 6].includes(new Date(f).getDay()));
    expect(enFinDeSemana).toEqual([]);
});
