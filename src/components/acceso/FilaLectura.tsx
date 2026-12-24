import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { FilaLectura as Lectura } from '../../db/ingresos';
import { PRESENTACION } from '../../lib/acceso';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';
import { coloresTono, horaCorta } from './tonos';

type Props = { lectura: Lectura; onPress?: () => void; mostrarDetalle?: boolean };

/** Fila del historial: ícono del resultado con su color, persona o código, puerta y hora. */
export function FilaLectura({ lectura: l, onPress, mostrarDetalle }: Props) {
  const pal = usePaleta();
  const p = PRESENTACION[l.resultado];
  const { fuerte, suave } = coloresTono(p.tono, pal);
  const titulo = l.nombre ?? `Código ${l.codigo || 'vacío'}`;
  const contenido = (
    <View className="flex-row items-center gap-m py-[10px]">
      <View className="h-[42px] w-[42px] items-center justify-center rounded-icono" style={{ backgroundColor: suave }}>
        <Ionicons name={p.icono} size={22} color={fuerte} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {titulo}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={mostrarDetalle ? 3 : 1}>
          {mostrarDetalle ? l.detalle : `${p.titulo} · ${l.puerta}`}
        </Text>
      </View>
      <View className="items-end gap-[2px]">
        <Text className="font-extra text-[13px] text-tinta">{horaCorta(l.fecha)}</Text>
        {!l.revisada ? <View className="h-[8px] w-[8px] rounded-pildora bg-alerta" accessibilityLabel="Sin revisar" /> : null}
      </View>
    </View>
  );
  if (!onPress) return contenido;
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${titulo}, ${p.titulo}, ${l.puerta}, ${horaCorta(l.fecha)}`}>
      {contenido}
    </Pulsa>
  );
}
