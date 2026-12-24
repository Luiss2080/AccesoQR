import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { BarraAvance } from '../../src/components/acceso/BarraAvance';
import { cuandoEs } from '../../src/components/acceso/TarjetaEvento';
import { Puertas } from '../../src/components/evento/Puertas';
import { Text } from '../../src/components/Texto';
import { AccesoRapido, Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, ContadorMonto, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { borrarEvento, elegirEventoActivo, eventoActivo, listarPuertas, obtenerEvento, type EventoResumen, type Puerta } from '../../src/db/eventos';
import { fechaAmigable } from '../../src/lib/fechas';
import { colores } from '../../src/theme';
import { anchoCelda, useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Detalle del evento: cifras, reglas, puertas y accesos a importar, escanear, alertas e informe. */
export default function DetalleEvento() {
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { puede } = useSesion();
  const { confirmar, toast } = useDialogos();
  const { esTablet, anchoUtil } = useDiseno();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [puertas, setPuertas] = useState<Puerta[]>([]);
  const [activo, setActivo] = useState(false);

  const cargar = useCallback(async () => {
    const e = await obtenerEvento(db, id);
    setEvento(e);
    if (!e) return;
    setPuertas(await listarPuertas(db, id));
    setActivo((await eventoActivo(db))?.id === id);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/eventos'));
  if (evento === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Evento" onAtras={volver} />}><Cargando filas={3} /></Pantalla>;
  if (!evento) return <Pantalla encabezado={<EncabezadoApp titulo="Evento" onAtras={volver} />}><Aviso titulo="No encontramos este evento" mensaje="Puede que lo hayan borrado." imagen={imagenes.vacios.eventos} accion="Volver" onAccion={volver} /></Pantalla>;
  const e = evento;
  const cuando = cuandoEs(e.fecha);
  const configura = puede('configurar');

  async function activar() {
    await elegirEventoActivo(db, e.id);
    setActivo(true);
    toast({ texto: `Las puertas escanean ahora «${e.nombre}»`, icono: 'qr-code' });
  }

  async function borrar() {
    const ok = await confirmar({ titulo: `¿Borrar «${e.nombre}»?`, mensaje: `Se borran sus ${e.inscritos} inscritos, los ingresos y las lecturas de este teléfono. Haz un respaldo antes si lo necesitas.`, icono: 'trash-outline', textoAceptar: 'Borrar evento', peligro: true });
    if (!ok) return;
    await borrarEvento(db, e.id);
    toast({ texto: 'Evento borrado', icono: 'trash' });
    router.replace('/eventos');
  }

  const accesos = [
    { icono: 'qr-code' as const, texto: 'Escanear', ruta: '/lectura-qr-sin-conexion', ok: activo },
    { icono: 'people' as const, texto: 'Asistentes', ruta: '/asistentes', ok: activo },
    { icono: 'cloud-upload' as const, texto: 'Importar', ruta: `/importar-inscritos?evento=${e.id}`, ok: configura },
    { icono: 'warning' as const, texto: 'Alertas', ruta: `/deteccion-repetidos?evento=${e.id}`, ok: true },
    { icono: 'bar-chart' as const, texto: 'Informe', ruta: `/informe-asistencia?evento=${e.id}`, ok: configura },
    { icono: 'sync' as const, texto: 'Sincronizar', ruta: '/sincronizacion-entre-puertas', ok: activo },
  ].filter((a) => a.ok);
  const celda = anchoCelda(esTablet ? anchoUtil : anchoUtil - espacios.l * 2, esTablet ? 6 : 3, espacios.m);

  const encabezado = (
    <EncabezadoApp
      titulo={e.nombre}
      subtitulo={`${fechaAmigable(e.fecha)}${e.lugar ? ` · ${e.lugar}` : ''}`}
      onAtras={volver}
      acciones={configura ? <BotonRedondo icono="create-outline" etiqueta="Editar evento" onPress={() => router.push(`/nuevo?id=${e.id}`)} /> : undefined}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row flex-wrap gap-s">
            <Insignia texto={cuando.texto} tono={cuando.tono} icono="calendar" />
            {activo ? <Insignia texto="Activo en las puertas" tono="exito" icono="radio-button-on" /> : null}
            <Insignia texto={`Código ${e.codigo}`} tono="neutro" icono="pricetag" />
          </View>
          <View className="flex-row items-end justify-between">
            <View>
              <ContadorMonto valor={e.asistieron} formato={(n) => String(Math.round(n))} className="font-extra text-[40px] leading-[46px] text-tinta" />
              <Text className="text-[13.5px] text-gris">de {e.inscritos} inscritos ingresaron</Text>
            </View>
            <Text className="font-extra text-[22px] text-acento">{e.inscritos ? Math.round((e.asistieron / e.inscritos) * 100) : 0}%</Text>
          </View>
          <BarraAvance fraccion={e.inscritos ? e.asistieron / e.inscritos : 0} color={colores.primario} />
          {!activo ? <BotonDegradado texto="Usar este evento en las puertas" icono="qr-code-outline" onPress={() => void activar()} /> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <View className="flex-row flex-wrap gap-m">
          {accesos.map((a) => (
            <View key={a.texto} style={{ width: celda }}>
              <AccesoRapido icono={a.icono} titulo={a.texto} onPress={() => router.push(a.ruta as never)} />
            </View>
          ))}
        </View>
      </Aparece>

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Reglas de la puerta" subtitulo="Cómo se valida cada entrada" />
            <FilaDato etiqueta="Reingreso" valor={e.reingreso ? (e.max_reingresos ? `Sí, hasta ${e.max_reingresos}` : 'Sí, sin límite') : 'No: la segunda lectura es alerta'} />
            <FilaDato etiqueta="Horario" valor={e.hora_inicio || e.hora_fin ? `${e.hora_inicio ?? '—'} a ${e.hora_fin ?? '—'}` : 'Sin horario fijo'} />
            <FilaDato etiqueta="Alertas sin revisar" valor={String(e.alertas)} color={e.alertas ? colores.alerta : undefined} />
            <FilaDato etiqueta="Ingresos sin compartir" valor={String(e.pendientes)} separador={false} />
          </Hoja>
        </Aparece>
        <Aparece indice={3} className={esTablet ? 'flex-1' : undefined}>
          <Puertas eventoId={e.id} puertas={puertas} editable={configura} onCambio={() => void cargar()} />
        </Aparece>
      </View>

      {configura ? (
        <Aparece indice={4}>
          <BotonDegradado texto="Borrar evento" icono="trash-outline" variante="peligro" onPress={() => void borrar()} />
        </Aparece>
      ) : null}
    </Pantalla>
  );
}
