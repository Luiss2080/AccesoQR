import { Image, View } from 'react-native';

import type { Asistente } from '../../db/asistentes';
import { nombreTipo } from '../../lib/tipos';
import { imagenTipo } from '../../ui/imagenes';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { horaCorta } from '../acceso/tonos';

/** Fila de asistente: ilustración del tipo, nombre, código y si ya está adentro. */
export function FilaAsistente({ asistente: a, onPress, onLongPress }: { asistente: Asistente; onPress: () => void; onLongPress?: () => void }) {
  const adentro = !!a.primer_ingreso;
  return (
    <Pulsa onPress={onPress} onLongPress={onLongPress} accessibilityLabel={`${a.nombre}, ${nombreTipo(a.tipo)}, código ${a.codigo}, ${adentro ? `ingresó a las ${horaCorta(a.primer_ingreso!)}` : 'todavía no ingresa'}`} className="flex-row items-center gap-m py-[10px]">
      <View className="h-[46px] w-[46px] items-center justify-center rounded-icono bg-marca-suave">
        <Image source={imagenTipo(a.tipo)} style={{ width: 38, height: 38 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {a.nombre}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {a.codigo} · {nombreTipo(a.tipo)}
          {a.empresa ? ` · ${a.empresa}` : ''}
        </Text>
      </View>
      {adentro ? <Insignia texto={a.ingresos > 1 ? `${horaCorta(a.primer_ingreso!)} · ${a.ingresos}x` : horaCorta(a.primer_ingreso!)} tono="exito" icono="enter" /> : <Insignia texto="Pendiente" tono="neutro" />}
    </Pulsa>
  );
}
