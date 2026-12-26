/** Piezas del Inicio: accesos rápidos y el panel del evento activo con contadores en vivo. */
import type { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { ScrollView, View } from 'react-native';

import type { EventoResumen } from '../../db/eventos';
import { fechaAmigable } from '../../lib/fechas';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { AccesoRapido, BotonDegradado, ContadorMonto, Hoja, Insignia, Pulsa } from '../ui';
import { BarraAvance } from '../acceso/BarraAvance';
import { cuandoEs } from '../acceso/TarjetaEvento';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloOrganizador?: boolean };

const ACCESOS: Acceso[] = [
  { icono: 'qr-code', titulo: 'Escanear', detalle: 'sin conexión', ruta: '/lectura-qr-sin-conexion' },
  { icono: 'warning', titulo: 'Alertas', detalle: 'repetidos', ruta: '/deteccion-repetidos' },
  { icono: 'sync', titulo: 'Puertas', detalle: 'sincronizar', ruta: '/sincronizacion-entre-puertas' },
  { icono: 'cloud-upload', titulo: 'Importar', detalle: 'inscritos CSV', ruta: '/importar-inscritos', soloOrganizador: true },
  { icono: 'bar-chart', titulo: 'Estadísticas', detalle: 'con gráficos', ruta: '/estadisticas', soloOrganizador: true },
  { icono: 'stats-chart', titulo: 'Informe', detalle: 'PDF y CSV', ruta: '/informe-asistencia', soloOrganizador: true },
  { icono: 'calendar', titulo: 'Eventos', detalle: 'y puertas', ruta: '/eventos', soloOrganizador: true },
];

export function AccesosInicio({ organizador, esTablet }: { organizador: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => organizador || !a.soloOrganizador);
  if (esTablet) {
    return (
      <View className="flex-row gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="flex-1">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[118px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

function Dato({ valor, texto, color }: { valor: number; texto: string; color?: string }) {
  return (
    <View className="min-w-[70px] flex-1 items-center rounded-boton bg-fondo px-xs py-m">
      <ContadorMonto valor={valor} formato={(n) => String(Math.round(n))} className="font-extra text-[22px] text-tinta" style={color ? { color } : undefined} />
      <Text className="text-center text-[12px] text-gris" numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}

type Props = { evento: EventoResumen; ultimaHora: number; onCambiar: () => void };

/** Hoja curva del evento activo: cuántos entraron, avance, última hora, alertas y el botón de escanear. */
export function PanelEvento({ evento: e, ultimaHora, onCambiar }: Props) {
  const pal = usePaleta();
  const cuando = cuandoEs(e.fecha);
  const porcentaje = e.inscritos ? Math.round((e.asistieron / e.inscritos) * 100) : 0;
  return (
    <Hoja relleno={espacios.xl} curva className="gap-l">
      <View className="flex-row items-start gap-m">
        <View className="flex-1 gap-xs">
          <Text className="text-[12.5px] font-negrita uppercase tracking-[0.5px] text-acento">Evento activo</Text>
          <Text className="font-extra text-[20px] leading-[25px] text-tinta" numberOfLines={2}>
            {e.nombre}
          </Text>
          <Text className="text-[13px] text-gris" numberOfLines={1}>
            {fechaAmigable(e.fecha)} · {e.hora_inicio ?? '--:--'} a {e.hora_fin ?? '--:--'} · {e.lugar ?? 'Sin lugar'}
          </Text>
        </View>
        <Pulsa onPress={onCambiar} accessibilityLabel="Cambiar evento activo" className="min-h-[44px] flex-row items-center gap-xs rounded-pildora bg-marca-suave px-m">
          <Text className="font-extra text-[13px] text-acento">Cambiar</Text>
        </Pulsa>
      </View>
      <View className="flex-row flex-wrap gap-s">
        <Insignia texto={cuando.texto} tono={cuando.tono} icono="calendar" />
        <Insignia texto={e.reingreso ? (e.max_reingresos ? `Reingreso hasta ${e.max_reingresos}` : 'Reingreso libre') : 'Sin reingreso'} tono={e.reingreso ? 'marca' : 'neutro'} icono="repeat" />
      </View>
      <View className="gap-xs">
        <View className="flex-row items-end justify-between">
          <Text className="text-[13px] text-gris">Adentro del evento</Text>
          <Text className="font-extra text-[13px] text-tinta">{porcentaje} % de inscritos</Text>
        </View>
        <BarraAvance fraccion={e.inscritos ? e.asistieron / e.inscritos : 0} color={pal.acento} />
      </View>
      <View className="flex-row gap-s">
        <Dato valor={e.asistieron} texto="ingresaron" color={pal.acento} />
        <Dato valor={e.inscritos} texto="inscritos" />
        <Dato valor={ultimaHora} texto="última hora" />
        <Dato valor={e.alertas} texto="alertas" color={e.alertas ? pal.alerta : undefined} />
      </View>
      <BotonDegradado texto="Escanear entradas" icono="qr-code-outline" onPress={() => router.push('/lectura-qr-sin-conexion')} />
    </Hoja>
  );
}
