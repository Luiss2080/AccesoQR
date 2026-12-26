/** Piezas de Estadísticas: tarjetas de resumen, asistencia por evento, ingresos por hora, tasa y ranking. */
import type { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Estadisticas } from '../../lib/estadisticas';
import { fechaCorta } from '../../lib/fechas';
import { numero } from '../../lib/format';
import { rangoHora } from '../../lib/informe';
import { colores } from '../../theme';
import { anchoCelda } from '../../ui/diseno';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, BarraRanking, BarrasDobles, ContadorMonto, Dona, Hoja, IconoMarca, Leyenda, TituloSeccion } from '../ui';

type Icono = keyof typeof Ionicons.glyphMap;

/** Cuatro tarjetas con los totales; en tablet van en una sola fila. */
export function Resumen({ datos, anchoUtil, esTablet }: { datos: Estadisticas; anchoUtil: number; esTablet: boolean }) {
  const tarjetas: { icono: Icono; etiqueta: string; valor: number; sufijo?: string; oscuro?: boolean }[] = [
    { icono: 'calendar', etiqueta: 'Eventos', valor: datos.eventos },
    { icono: 'people', etiqueta: 'Inscritos', valor: datos.inscritos, oscuro: true },
    { icono: 'enter', etiqueta: 'Asistieron', valor: datos.asistieron },
    { icono: 'speedometer', etiqueta: 'Tasa de asistencia', valor: datos.tasa, sufijo: ' %', oscuro: true },
  ];
  return (
    <View className="flex-row flex-wrap gap-m">
      {tarjetas.map((t, i) => (
        <Aparece key={t.etiqueta} indice={i} style={{ width: anchoCelda(anchoUtil, esTablet ? 4 : 2, 12) }}>
          <Hoja className="gap-s" relleno={14}>
            <IconoMarca icono={t.icono} tamano={40} variante={t.oscuro ? 'oscuro' : 'marca'} />
            <ContadorMonto valor={t.valor} formato={(v) => `${numero(v)}${t.sufijo ?? ''}`} className="font-extra text-[20px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
            <Text className="text-[12.5px] text-gris" numberOfLines={2}>
              {t.etiqueta}
            </Text>
          </Hoja>
        </Aparece>
      ))}
    </View>
  );
}

/** Inscritos contra asistentes en los últimos eventos. */
export function PorEvento({ datos, alto }: { datos: Estadisticas; alto: number }) {
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Asistentes por evento" subtitulo="Inscritos y quiénes ingresaron, en los últimos eventos" />
      <BarrasDobles
        datos={datos.porEvento.map((e, i) => ({ etiqueta: fechaCorta(e.fecha), a: e.inscritos, b: e.asistieron, resaltada: i === datos.porEvento.length - 1 }))}
        colorA={colores.alerta}
        colorB={colores.primario}
        alto={alto}
        describir={(d) => `${d.etiqueta}: ${d.a} inscritos y ${d.b} asistieron`}
      />
      <View className="flex-row flex-wrap justify-center gap-l">
        <Leyenda color={colores.alerta} texto="Inscritos" />
        <Leyenda color={colores.primario} texto="Asistieron" />
      </View>
    </Hoja>
  );
}

/** Ingresos y reingresos por hora del día, sumando todos los eventos. */
export function PorHora({ datos, alto }: { datos: Estadisticas; alto: number }) {
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Ingresos por hora" subtitulo={datos.horaPico != null ? `Hora pico: ${rangoHora(datos.horaPico)}` : 'Todavía sin ingresos'} />
      {datos.porHora.length ? (
        <>
          <BarrasDobles
            datos={datos.porHora.map((h) => ({ etiqueta: `${String(h.hora).padStart(2, '0')}h`, a: h.reingresos, b: h.ingresos, resaltada: h.hora === datos.horaPico }))}
            colorA={colores.alerta}
            colorB={colores.primario}
            alto={alto}
            describir={(d) => `${d.etiqueta}: ${d.b} ingresos y ${d.a} reingresos`}
          />
          <View className="flex-row flex-wrap justify-center gap-l">
            <Leyenda color={colores.primario} texto={`Ingresos (${numero(datos.ingresos)})`} />
            <Leyenda color={colores.alerta} texto={`Reingresos (${numero(datos.reingresos)})`} />
          </View>
        </>
      ) : (
        <Text className="text-[13.5px] text-gris">Cuando las puertas empiecen a leer entradas, aquí verás a qué hora llega la gente.</Text>
      )}
    </Hoja>
  );
}

/** Dona con la tasa de asistencia: quienes ingresaron contra quienes no vinieron. */
export function Tasa({ datos }: { datos: Estadisticas }) {
  const pal = usePaleta();
  const faltaron = Math.max(0, datos.inscritos - datos.asistieron);
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Tasa de asistencia" subtitulo={`${numero(datos.asistieron)} de ${numero(datos.inscritos)} inscritos ingresaron`} />
      <View className="items-center">
        <Dona
          porciones={[
            { clave: 'si', texto: 'Asistieron', valor: datos.asistieron, color: colores.primario },
            { clave: 'no', texto: 'No vinieron', valor: faltaron, color: pal.pista },
          ]}
          centro={`${datos.tasa}%`}
          subtitulo="asistencia"
        />
      </View>
      <View className="flex-row flex-wrap justify-center gap-l">
        <Leyenda color={colores.primario} texto={`Asistieron (${numero(datos.asistieron)})`} />
        <Leyenda color={pal.pista} texto={`No vinieron (${numero(faltaron)})`} />
      </View>
    </Hoja>
  );
}

/** Los eventos con mejor asistencia, con su barra. */
export function Ranking({ datos }: { datos: Estadisticas }) {
  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Mejor asistencia" subtitulo="Eventos con inscritos, de mayor a menor tasa" />
      {datos.ranking.map((e, i) => (
        <View key={e.id} className="gap-xs">
          <View className="flex-row items-center justify-between gap-s">
            <Text className="flex-1 font-negrita text-[14px] text-tinta" numberOfLines={1}>
              {e.nombre}
            </Text>
            <Text className="font-extra text-[14px] text-tinta">{e.tasa} %</Text>
          </View>
          <BarraRanking fraccion={e.tasa / 100} color={colores.primario} retraso={i * 80} />
          <Text className="text-[12px] text-gris">
            {fechaCorta(e.fecha)} · {numero(e.asistieron)} de {numero(e.inscritos)}
          </Text>
        </View>
      ))}
    </Hoja>
  );
}
