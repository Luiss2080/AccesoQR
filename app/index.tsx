import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaLectura } from '../src/components/acceso/FilaLectura';
import { TarjetaEvento } from '../src/components/acceso/TarjetaEvento';
import { AccesosInicio, PanelEvento } from '../src/components/inicio/Piezas';
import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, HojaApp, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { elegirEventoActivo, eventoActivo, listarEventos, type EventoResumen } from '../src/db/eventos';
import { contadores, listarLecturas, type FilaLectura as Lectura } from '../src/db/ingresos';
import { nombreOrganizacion } from '../src/db/organizacion';
import { saludo } from '../src/lib/fechas';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = { organizacion: string; activo: EventoResumen | null; eventos: EventoResumen[]; ultimaHora: number; ultimas: Lectura[] };

/** Inicio: evento activo con contadores en vivo, accesos rápidos, cola de envío y la actividad reciente. */
export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede, nombreRol } = useSesion();
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [elegir, setElegir] = useState(false);
  const organizador = puede('configurar');

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [organizacion, activo, eventos] = await Promise.all([nombreOrganizacion(db), eventoActivo(db), listarEventos(db), cargarAvisos()]);
      const [c, ultimas] = activo ? await Promise.all([contadores(db, activo.id), listarLecturas(db, activo.id, {}, 5)]) : [null, null];
      setDatos({ organizacion, activo, eventos, ultimaHora: c?.ultimaHora ?? 0, ultimas: ultimas?.filas ?? [] });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, cargarAvisos]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  async function activar(e: EventoResumen) {
    setElegir(false);
    await elegirEventoActivo(db, e.id);
    await cargar();
    toast({ texto: `El escáner trabaja con ${e.nombre}`, icono: 'qr-code' });
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}${usuario.puerta ? ` · ${usuario.puerta}` : ''}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Notificaciones" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="help-circle-outline" etiqueta="Ayuda" onPress={() => router.push('/ayuda')} />
        </>
      }
    />
  );

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={async () => {
        setRefrescando(true);
        await cargar();
        setRefrescando(false);
      }}
      tintColor={pal.acento}
    />
  );

  return (
    <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los eventos. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.activo ? (
        <Aparece>
          <Aviso
            titulo={`${datos.organizacion} todavía no tiene eventos`}
            mensaje={organizador ? 'Crea tu primer evento con sus puertas y la regla de reingreso, y después importa la lista de inscritos.' : 'Pídele al organizador que cree el evento y cargue la lista de inscritos.'}
            imagen={imagenes.vacios.eventos}
            accion={organizador ? 'Crear evento' : undefined}
            iconoAccion="add-circle"
            onAccion={() => router.push('/nuevo')}
          />
        </Aparece>
      ) : (
        <>
          <Aparece>
            <PanelEvento evento={datos.activo} ultimaHora={datos.ultimaHora} onCambiar={() => setElegir(true)} />
          </Aparece>
          <Aparece indice={1}>
            <AccesosInicio organizador={organizador} esTablet={esTablet} />
          </Aparece>
          {datos.activo.pendientes > 0 ? (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                <OpcionHoja
                  icono="cloud-upload"
                  texto={`${datos.activo.pendientes} ${datos.activo.pendientes === 1 ? 'ingreso' : 'ingresos'} en la cola`}
                  detalle="Guardados en este teléfono; compártelos con las otras puertas"
                  onPress={() => router.push('/sincronizacion-entre-puertas')}
                />
              </Hoja>
            </Aparece>
          ) : null}
          <Aparece indice={3}>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo="Actividad reciente" subtitulo="Últimas lecturas en las puertas" accion="Ver todo" onAccion={() => router.push('/historial')} />
              {datos.ultimas.length === 0 ? (
                <Text className="py-m text-[13.5px] text-gris">Todavía no se leyó ninguna entrada en este evento.</Text>
              ) : (
                datos.ultimas.map((l, i) => (
                  <View key={l.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaLectura lectura={l} onPress={l.asistente_id ? () => router.push(`/asistente/${l.asistente_id}`) : () => router.push('/historial')} />
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
        </>
      )}

      <HojaApp visible={elegir} titulo="Evento del escáner" subtitulo="Las puertas validan contra este evento" onCerrar={() => setElegir(false)}>
        <View className="gap-m pt-m">
          {(datos?.eventos ?? []).map((e) => (
            <TarjetaEvento key={e.id} evento={e} activo={e.id === datos?.activo?.id} onPress={() => void activar(e)} />
          ))}
        </View>
      </HojaApp>
    </Pantalla>
  );
}
