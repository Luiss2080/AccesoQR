import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { MODO_DEMO } from '../../modoDemo';
import type { Evento } from '../../db/eventos';
import { contenidoQR } from '../../lib/qr';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, Hoja } from '../ui';

type Prueba = { texto: string; valor: string };

/** Códigos reales de la base para probar el escáner en desarrollo (como el acceso rápido del login). */
async function codigosDePrueba(db: ReturnType<typeof useSQLiteContext>, evento: Evento): Promise<Prueba[]> {
  const pendiente = await db.getFirstAsync<{ codigo: string }>('SELECT codigo FROM asistentes a WHERE evento_id = ? AND NOT EXISTS (SELECT 1 FROM ingresos i WHERE i.asistente_id = a.id) ORDER BY codigo DESC LIMIT 1', evento.id);
  const adentro = await db.getFirstAsync<{ codigo: string }>('SELECT a.codigo FROM asistentes a JOIN ingresos i ON i.asistente_id = a.id WHERE a.evento_id = ? ORDER BY i.fecha LIMIT 1', evento.id);
  const otro = await db.getFirstAsync<{ codigo: string; clave: string }>('SELECT codigo, clave FROM eventos WHERE id != ? LIMIT 1', evento.id);
  const lista: Prueba[] = [];
  if (pendiente) lista.push({ texto: `QR de ${pendiente.codigo}`, valor: contenidoQR(evento.clave, evento.codigo, pendiente.codigo) });
  if (adentro) lista.push({ texto: `Ya ingresó (${adentro.codigo})`, valor: contenidoQR(evento.clave, evento.codigo, adentro.codigo) });
  if (otro) lista.push({ texto: 'De otro evento', valor: contenidoQR(otro.clave, otro.codigo, 'A0001') });
  lista.push({ texto: 'Alterado', valor: `AQR1.${evento.codigo}.A0001.000000` });
  return lista;
}

/** Ingreso manual del código impreso: la alternativa real cuando no hay cámara, permiso o es la web. */
export function Manual({ evento, onLeer, onCamara }: { evento: Evento; onLeer: (texto: string) => void; onCamara?: () => void }) {
  const db = useSQLiteContext();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pruebas, setPruebas] = useState<Prueba[]>([]);

  useEffect(() => {
    if (MODO_DEMO) void codigosDePrueba(db, evento).then(setPruebas);
  }, [db, evento]);

  function validar() {
    if (!codigo.trim()) return setError('Escribe el código de la entrada');
    setError(null);
    onLeer(codigo);
    setCodigo('');
  }

  return (
    <Hoja relleno={espacios.xl} className="w-full max-w-hoja gap-l">
      <View className="gap-xs">
        <Text accessibilityRole="header" className="font-extra text-[19px] text-tinta">
          Escribe el código
        </Text>
        <Text className="text-[13.5px] leading-[19px] text-gris">El que está impreso debajo del QR (por ejemplo A0012) o el texto completo del QR. Se valida en el teléfono, sin internet.</Text>
      </View>
      <Campo
        etiqueta="Código de la entrada"
        icono="qr-code"
        placeholder="Ej.: A0012"
        value={codigo}
        onChangeText={(t) => {
          setCodigo(t);
          setError(null);
        }}
        error={error}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={validar}
        autoFocus
      />
      <BotonDegradado texto="Validar entrada" icono="checkmark-circle-outline" onPress={validar} />
      {onCamara ? <BotonDegradado texto="Usar la cámara" icono="camera-outline" variante="contorno" onPress={onCamara} /> : null}
      {pruebas.length ? (
        <View className="gap-s">
          <Text className="font-extra text-[13px] text-gris">Probar con (modo demostración)</Text>
          <Chips<string> etiqueta="Códigos de prueba" valor="" onCambiar={(v) => onLeer(v)} opciones={pruebas.map((p) => ({ valor: p.valor, texto: p.texto }))} />
        </View>
      ) : null}
    </Hoja>
  );
}
