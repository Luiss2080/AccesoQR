import { View } from 'react-native';

import { numero, porcentaje } from '../../lib/format';
import { rangoHora, type Informe } from '../../lib/informe';
import { COLOR_TIPO } from '../../lib/tipos';
import { colores } from '../../theme';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BarraRanking, BarrasDobles, Dona, Hoja, Leyenda, TituloSeccion } from '../ui';

/** Ingresos y reingresos por hora, con la hora pico resaltada. */
export function PorHora({ informe }: { informe: Informe }) {
  const datos = informe.porHora.map((h) => ({ etiqueta: `${String(h.hora).padStart(2, '0')}h`, a: h.ingresos, b: h.reingresos, resaltada: h.hora === informe.horaPico }));
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Ingresos por hora" subtitulo={informe.horaPico != null ? `Hora pico: ${rangoHora(informe.horaPico)}` : 'Todavía sin ingresos'} />
      {datos.length ? (
        <>
          <BarrasDobles datos={datos} colorA={colores.primario} colorB={colores.alerta} describir={(d) => `${d.etiqueta}: ${d.a} ingresos y ${d.b} reingresos`} />
          <View className="flex-row flex-wrap gap-l">
            <Leyenda color={colores.primario} texto="Ingresos" />
            <Leyenda color={colores.alerta} texto="Reingresos" />
          </View>
        </>
      ) : (
        <Text className="text-[13.5px] text-gris">Cuando las puertas empiecen a leer entradas, aquí verás a qué hora llega la gente.</Text>
      )}
    </Hoja>
  );
}

/** Asistencia por tipo de entrada: dona de quienes ingresaron y tasa por tipo. */
export function PorTipo({ informe }: { informe: Informe }) {
  const tipos = informe.porTipo.filter((t) => t.inscritos > 0);
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Por tipo de entrada" subtitulo="Quiénes ingresaron de cada tipo" />
      <View className="items-center">
        <Dona porciones={tipos.map((t) => ({ clave: t.tipo, texto: t.nombre, valor: t.asistieron, color: COLOR_TIPO[t.tipo] }))} centro={`${informe.tasa}%`} subtitulo="asistencia" />
      </View>
      {tipos.map((t) => (
        <View key={t.tipo} className="flex-row items-center justify-between gap-m">
          <Leyenda color={COLOR_TIPO[t.tipo]} texto={t.nombre} />
          <Text className="font-negrita text-[13.5px] text-tinta">
            {t.asistieron} de {t.inscritos} · {porcentaje(t.asistieron, t.inscritos)}%
          </Text>
        </View>
      ))}
    </Hoja>
  );
}

/** Ingresos por puerta en barras horizontales. */
export function PorPuerta({ informe }: { informe: Informe }) {
  const max = Math.max(1, ...informe.porPuerta.map((p) => p.ingresos));
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Por puerta" subtitulo="Primeros ingresos en cada puerta" />
      {informe.porPuerta.length === 0 ? <Text className="text-[13.5px] text-gris">Sin ingresos todavía.</Text> : null}
      {informe.porPuerta.map((p, i) => (
        <View key={p.puerta} className="gap-xs">
          <View className="flex-row justify-between">
            <Text className="font-negrita text-[14px] text-tinta">{p.puerta}</Text>
            <Text className="font-extra text-[14px] text-acento">{numero(p.ingresos)}</Text>
          </View>
          <BarraRanking fraccion={p.ingresos / max} color={colores.primario} retraso={i * 120} />
        </View>
      ))}
    </Hoja>
  );
}
