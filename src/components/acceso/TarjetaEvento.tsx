import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import type { EventoResumen } from '../../db/eventos';
import { diasEntre } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { BarraAvance } from './BarraAvance';

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/** Cuándo es el evento: «Hoy», «En 3 días», «Hace 12 días». */
export function cuandoEs(fecha: string, hoy = hoyISO()): { texto: string; tono: 'exito' | 'marca' | 'neutro' } {
  const d = diasEntre(hoy, fecha);
  if (d === 0) return { texto: 'Hoy', tono: 'exito' };
  if (d === 1) return { texto: 'Mañana', tono: 'marca' };
  if (d > 1) return { texto: `En ${d} días`, tono: 'marca' };
  return { texto: d === -1 ? 'Ayer' : `Hace ${-d} días`, tono: 'neutro' };
}

type Props = { evento: EventoResumen; activo?: boolean; onPress: () => void; onFavorito?: () => void };

/** Tarjeta de evento: fecha en bloque, nombre, lugar, avance de ingresos y estado. */
export function TarjetaEvento({ evento: e, activo, onPress, onFavorito }: Props) {
  const pal = usePaleta();
  const [, m, d] = e.fecha.split('-');
  const cuando = cuandoEs(e.fecha);
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${e.nombre}, ${cuando.texto}, ${e.asistieron} de ${e.inscritos} ingresaron`} className={`gap-m rounded-tarjeta bg-superficie p-l shadow-tarjeta ${activo ? 'border-2 border-marca' : ''}`}>
      <View className="flex-row items-start gap-m">
        <View className="h-[58px] w-[54px] items-center justify-center rounded-boton bg-marca-suave">
          <Text className="font-extra text-[22px] leading-[24px] text-acento">{Number(d)}</Text>
          <Text className="font-extra text-[11px] text-acento">{MESES[Number(m) - 1]}</Text>
        </View>
        <View className="flex-1 gap-[3px]">
          <Text className="font-extra text-[16px] text-tinta" numberOfLines={2}>
            {e.nombre}
          </Text>
          <View className="flex-row items-center gap-xs">
            <Ionicons name="location-outline" size={13} color={pal.gris} />
            <Text className="flex-1 text-[12.5px] text-gris" numberOfLines={1}>
              {e.lugar || 'Sin lugar'} · {e.codigo}
            </Text>
          </View>
        </View>
        {onFavorito ? (
          <Pressable onPress={onFavorito} hitSlop={10} accessibilityRole="button" accessibilityLabel={e.favorito ? 'Quitar de destacados' : 'Destacar evento'} className="h-[44px] w-[44px] items-center justify-center">
            <Ionicons name={e.favorito ? 'star' : 'star-outline'} size={22} color={e.favorito ? '#F59E0B' : pal.gris} />
          </Pressable>
        ) : null}
      </View>
      <View className="gap-xs">
        <View className="flex-row justify-between">
          <Text className="text-[12.5px] text-gris">Ingresaron</Text>
          <Text className="font-extra text-[12.5px] text-tinta">
            {e.asistieron} de {e.inscritos}
          </Text>
        </View>
        <BarraAvance fraccion={e.inscritos ? e.asistieron / e.inscritos : 0} color={pal.acento} alto={8} />
      </View>
      <View className="flex-row flex-wrap gap-s">
        <Insignia texto={cuando.texto} tono={cuando.tono} icono="calendar" />
        {activo ? <Insignia texto="Activo en el escáner" tono="oscuro" icono="qr-code" /> : null}
        {e.reingreso ? <Insignia texto={e.max_reingresos ? `Reingreso hasta ${e.max_reingresos}` : 'Reingreso libre'} tono="marca" icono="repeat" /> : null}
        {e.alertas ? <Insignia texto={`${e.alertas} alertas`} tono="alerta" icono="warning" /> : null}
      </View>
    </Pulsa>
  );
}
