import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { PorEvento, PorHora, Ranking, Resumen, Tasa } from '../src/components/estadisticas/Piezas';
import { Aparece, Aviso, Cargando, Chips, EncabezadoApp, Hoja, Pantalla } from '../src/components/ui';
import { estadisticasGenerales } from '../src/db/estadisticas';
import { sumarDias } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import type { Estadisticas as Datos } from '../src/lib/estadisticas';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

type Periodo = 30 | 90 | 0;

/** Estadísticas con gráficos: eventos, asistentes, ingresos por hora y tasa de asistencia. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [periodo, setPeriodo] = useState<Periodo>(90);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setDatos(await estadisticasGenerales(db, periodo ? sumarDias(hoyISO(), -periodo) : null));
  }, [db, periodo]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;
  const alto = esTablet ? 200 : 150;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Estadísticas" subtitulo="Cómo van tus eventos" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja relleno={12}>
          <Chips<Periodo>
            etiqueta="Período"
            valor={periodo}
            onCambiar={setPeriodo}
            opciones={[
              { valor: 30, texto: '30 días' },
              { valor: 90, texto: '90 días' },
              { valor: 0, texto: 'Todo' },
            ]}
          />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : datos.eventos === 0 ? (
        <Aviso titulo="Todavía no hay eventos" mensaje="Cuando crees eventos y las puertas lean entradas, aquí ves cuánta gente llega y a qué hora." imagen={imagenes.vacios.informe} accion="Crear evento" iconoAccion="add-circle" onAccion={() => router.push('/nuevo')} />
      ) : (
        <>
          <Resumen datos={datos} anchoUtil={anchoUtil} esTablet={esTablet} />
          <View className="flex-row flex-wrap gap-l">
            <Aparece indice={2} style={{ width: mitad ?? '100%' }}>
              <PorEvento datos={datos} alto={alto} />
            </Aparece>
            <Aparece indice={3} style={{ width: mitad ?? '100%' }}>
              <PorHora datos={datos} alto={alto} />
            </Aparece>
            <Aparece indice={4} style={{ width: mitad ?? '100%' }}>
              <Tasa datos={datos} />
            </Aparece>
            {datos.ranking.length ? (
              <Aparece indice={5} style={{ width: mitad ?? '100%' }}>
                <Ranking datos={datos} />
              </Aparece>
            ) : null}
          </View>
        </>
      )}
    </Pantalla>
  );
}
