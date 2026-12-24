import { generarAvisos } from '../avisos';

const base = { hoy: '2026-12-24', importaciones: [], reclamos: [], avisarAlertas: true };
const evento = { id: 1, nombre: 'Expo', fecha: '2026-12-24', alertas: 0, pendientes: 0, inscritos: 100 };

describe('avisos', () => {
  it('avisa alertas, cola grande y evento de hoy', () => {
    const a = generarAvisos({ ...base, eventos: [{ ...evento, alertas: 3, pendientes: 14 }] });
    expect(a.map((x) => x.clave.split(':')[0])).toEqual(['alertas', 'cola', 'evento']);
    expect(a[0].ruta).toBe('/deteccion-repetidos?evento=1');
  });

  it('respeta la preferencia de no avisar alertas y no avisa eventos lejanos', () => {
    expect(generarAvisos({ ...base, avisarAlertas: false, eventos: [{ ...evento, alertas: 3, fecha: '2027-02-01' }] })).toEqual([]);
  });

  it('la clave cambia cuando cambia el dato (vuelve a quedar sin leer)', () => {
    const uno = generarAvisos({ ...base, eventos: [{ ...evento, alertas: 1 }] })[0].clave;
    const dos = generarAvisos({ ...base, eventos: [{ ...evento, alertas: 2 }] })[0].clave;
    expect(uno).not.toBe(dos);
  });

  it('avisa importaciones con rechazos recientes y reclamos respondidos', () => {
    const a = generarAvisos({
      ...base,
      eventos: [],
      importaciones: [{ id: 4, evento: 'Expo', rechazadas: 2, fecha: '2026-12-22T10:00:00Z' }],
      reclamos: [{ id: 9, tema: 'Una idea', estado: 'resuelto', actualizado_en: '2026-12-23', nota: 'Listo' }],
    });
    expect(a.map((x) => x.tono)).toEqual(['aviso', 'exito']);
  });
});
