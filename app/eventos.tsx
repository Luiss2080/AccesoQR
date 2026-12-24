import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { TarjetaEvento } from '../src/components/acceso/TarjetaEvento';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla } from '../src/components/ui';
import { alternarFavorito, eventoActivo, listarEventos, type EventoResumen } from '../src/db/eventos';
import { hoyISO } from '../src/lib/format';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

type Filtro = 'todos' | 'proximos' | 'pasados' | 'favoritos';

/** Eventos de la organización: buscador, filtros, favoritos y cuál es el activo en las puertas. */
export default function Eventos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const [lista, setLista] = useState<EventoResumen[] | null>(null);
  const [activo, setActivo] = useState<number | null>(null);
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setLista(await listarEventos(db));
    setActivo((await eventoActivo(db))?.id ?? null);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const hoy = hoyISO();
  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase();
    return (lista ?? []).filter((e) => {
      if (t && !`${e.nombre} ${e.lugar ?? ''} ${e.codigo}`.toLowerCase().includes(t)) return false;
      if (filtro === 'proximos') return e.fecha >= hoy;
      if (filtro === 'pasados') return e.fecha < hoy;
      if (filtro === 'favoritos') return !!e.favorito;
      return true;
    });
  }, [lista, texto, filtro, hoy]);

  async function favorito(e: EventoResumen) {
    await alternarFavorito(db, e.id);
    await cargar();
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Eventos"
      subtitulo={lista ? `${lista.length} ${lista.length === 1 ? 'evento' : 'eventos'}` : 'Tu organización'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={puede('eventos') ? <BotonRedondo icono="add" etiqueta="Nuevo evento" onPress={() => router.push('/nuevo')} /> : undefined}
    />
  );
  const cols = esTablet ? Math.min(columnas, 2) : 1;
  const celda = anchoCelda(anchoUtil, cols);
  const cuenta = (f: Filtro) => (lista ?? []).filter((e) => (f === 'proximos' ? e.fecha >= hoy : f === 'pasados' ? e.fecha < hoy : f === 'favoritos' ? !!e.favorito : true)).length;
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
    <Pantalla encabezado={encabezado} refreshControl={refresco}>
      <Aparece>
        <Hoja relleno={12} className="gap-s">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por nombre, lugar o código" />
          <Chips<Filtro>
            etiqueta="Filtrar eventos"
            deslizable
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos', contador: cuenta('todos') },
              { valor: 'proximos', texto: 'Hoy y próximos', icono: 'calendar-outline', contador: cuenta('proximos') },
              { valor: 'pasados', texto: 'Pasados', icono: 'time-outline', contador: cuenta('pasados') },
              { valor: 'favoritos', texto: 'Favoritos', icono: 'star-outline', contador: cuenta('favoritos') },
            ]}
          />
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={3} />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={lista.length ? 'Ningún evento con ese filtro' : 'Todavía no hay eventos'}
            mensaje={lista.length ? 'Prueba con otra búsqueda o quita el filtro.' : 'Crea tu primer evento: nombre, fecha, puertas y si permite reingresos. Después importas a los inscritos.'}
            imagen={texto ? imagenes.vacios.busqueda : imagenes.vacios.eventos}
            accion={!lista.length && puede('eventos') ? 'Crear evento' : undefined}
            iconoAccion="add-circle"
            onAccion={() => router.push('/nuevo')}
          />
        </Aparece>
      ) : (
        <View className="flex-row flex-wrap gap-l">
          {visibles.map((e, i) => (
            <Aparece key={e.id} indice={Math.min(i + 1, 6)} style={{ width: cols > 1 ? celda : '100%' }}>
              <TarjetaEvento evento={e} activo={e.id === activo} onPress={() => router.push(`/detalle/${e.id}`)} onFavorito={() => void favorito(e)} />
            </Aparece>
          ))}
        </View>
      )}
    </Pantalla>
  );
}
