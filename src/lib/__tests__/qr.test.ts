import { contenidoQR, firmar, leerCodigo, normalizarCodigo, siguienteCodigo, validarCodigoAsistente, validarCodigoEvento } from '../qr';

describe('qr', () => {
  it('arma y lee el contenido firmado', () => {
    const t = contenidoQR('k', 'expo26', 'a0001');
    expect(t).toMatch(/^AQR1\.EXPO26\.A0001\.[0-9a-f]{6}$/);
    expect(leerCodigo(t)).toEqual({ tipo: 'firmado', evento: 'EXPO26', codigo: 'A0001', firma: firmar('k', 'EXPO26', 'A0001') });
  });

  it('la firma cambia con la clave del evento', () => {
    expect(firmar('a', 'EXPO26', 'A0001')).not.toBe(firmar('b', 'EXPO26', 'A0001'));
  });

  it('un código escrito a mano es simple y uno vacío es vacío', () => {
    expect(leerCodigo(' a 0012 ')).toEqual({ tipo: 'simple', codigo: 'A0012' });
    expect(leerCodigo('   ')).toEqual({ tipo: 'vacio' });
  });

  it('valida los códigos de evento y de asistente', () => {
    expect(validarCodigoEvento('EXPO26')).toBeNull();
    expect(validarCodigoEvento('EX')).not.toBeNull();
    expect(validarCodigoEvento('ÑANDÚ')).not.toBeNull();
    expect(validarCodigoAsistente('VIP-001')).toBeNull();
    expect(validarCodigoAsistente('')).toBe('Completa este campo');
    expect(normalizarCodigo(' ab 1 ')).toBe('AB1');
  });

  it('sugiere el siguiente código libre', () => {
    expect(siguienteCodigo([])).toBe('A0001');
    expect(siguienteCodigo(['A0001', 'A0009', 'B0100'])).toBe('A0010');
  });
});
