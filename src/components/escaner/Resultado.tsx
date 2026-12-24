import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Lectura } from '../../db/ingresos';
import { PRESENTACION } from '../../lib/acceso';
import { nombreTipo } from '../../lib/tipos';
import { imagenTipo } from '../../ui/imagenes';
import { Text } from '../Texto';
import { BotonDegradado, Pulsa, useReducirMovimiento } from '../ui';
import { horaCorta } from '../acceso/tonos';

/** Fondo de pantalla completa de cada tono: se distingue de lejos, con buen contraste para el texto blanco. */
const FONDO = { exito: '#15803D', alerta: '#C2410C', peligro: '#B91C1C', marca: '#6B21A8' } as const;

type Props = { lectura: Lectura; onSiguiente: () => void; onVerAsistente?: () => void; cuentaAtras: number | null };

/** Resultado de la lectura a pantalla completa: color, ícono, persona, motivo y qué hacer. */
export function Resultado({ lectura, onSiguiente, onVerAsistente, cuentaAtras }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [escala] = useState(() => new Animated.Value(reducir ? 1 : 0.6));
  useEffect(() => {
    if (!reducir) Animated.spring(escala, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [escala, reducir]);

  const p = PRESENTACION[lectura.resultado.estado];
  const a = lectura.asistente;
  const r = lectura.resultado;
  const primero = r.estado === 'repetido' || r.estado === 'limite_reingresos' || r.estado === 'reingreso' ? r.primero : null;

  return (
    <View className="absolute inset-0 z-[10] items-center justify-center px-xl" style={{ backgroundColor: FONDO[p.tono], paddingTop: top + 16, paddingBottom: bottom + 16 }} accessibilityLiveRegion="assertive" accessibilityViewIsModal>
      <View className="w-full max-w-hoja flex-1 items-center justify-center gap-l">
        <Animated.View style={{ transform: [{ scale: escala }] }} className="h-[132px] w-[132px] items-center justify-center rounded-pildora bg-white/20">
          <Ionicons name={p.icono} size={92} color="#FFFFFF" />
        </Animated.View>
        <Text accessibilityRole="header" className="text-center font-extra text-[30px] leading-[36px] text-white">
          {p.titulo}
        </Text>
        {a ? (
          <View className="w-full flex-row items-center gap-m rounded-tarjeta bg-white/15 p-l">
            <Image source={imagenTipo(a.tipo)} style={{ width: 56, height: 56 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1">
              <Text className="font-extra text-[19px] text-white" numberOfLines={2}>
                {a.nombre}
              </Text>
              <Text className="text-[14px] text-white/90">
                {nombreTipo(a.tipo)} · {a.codigo}
                {a.empresa ? ` · ${a.empresa}` : ''}
              </Text>
            </View>
          </View>
        ) : lectura.codigo ? (
          <Text className="font-extra text-[16px] text-white/90">Código {lectura.codigo}</Text>
        ) : null}
        <Text className="text-center text-[16px] leading-[23px] text-white">{lectura.detalle}</Text>
        {primero ? (
          <View className="flex-row gap-s">
            <View className="items-center rounded-boton bg-black/20 px-l py-s">
              <Text className="text-[12px] text-white/85">Primer ingreso</Text>
              <Text className="font-extra text-[20px] text-white">{horaCorta(primero.fecha)}</Text>
            </View>
            <View className="items-center rounded-boton bg-black/20 px-l py-s">
              <Text className="text-[12px] text-white/85">Puerta</Text>
              <Text className="font-extra text-[16px] text-white" numberOfLines={1}>
                {primero.puerta}
              </Text>
            </View>
          </View>
        ) : null}
        <Text className="text-[12px] text-white/75">Validado sin conexión en {Math.max(1, lectura.ms)} ms</Text>
      </View>
      <View className="w-full max-w-hoja gap-m">
        <Pulsa onPress={onSiguiente} accessibilityLabel={cuentaAtras ? `Siguiente, vuelve solo en ${cuentaAtras} segundos` : 'Leer el siguiente'} className="min-h-[56px] flex-row items-center justify-center gap-s rounded-boton bg-white">
          <Ionicons name="scan" size={22} color={FONDO[p.tono]} />
          <Text className="font-extra text-[17px]" style={{ color: FONDO[p.tono] }}>
            {cuentaAtras ? `Siguiente (${cuentaAtras})` : 'Leer el siguiente'}
          </Text>
        </Pulsa>
        {onVerAsistente ? <BotonDegradado texto="Ver ficha del asistente" icono="person-outline" variante="contorno" onPress={onVerAsistente} /> : null}
      </View>
    </View>
  );
}
