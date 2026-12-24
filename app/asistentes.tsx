import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaAsistente } from '../src/components/asistentes/FilaAsistente';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, VerMas, useDialogos } from '../src/components/ui';
import { borrarAsistente, contarPorTipo, listarAsistentes, type Asistente, type FiltroAsistentes } from '../src/db/asistentes';
import { eventoActivo, type EventoResumen } from '../src/db/eventos';
import { NOMBRE_TIPO, TIPOS } from '../src/lib/tipos';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

const TANDA = 50;
type Estado = NonNullable<FiltroAsistentes['estado']>;
type Orden = NonNullable<FiltroAsistentes['orden']>;

/** Asistentes del evento activo: buscador, filtros por estado y tipo, orden, páginas de 50 y acciones. */
export default function Asistentes() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState<Estado>('todos');
  const [tipo, setTipo] = useState<string>('');
  const [orden, setOrden] = useState<Orden>('nombre');
  const [datos, setDatos] = useState<{ filas: Asistente[]; total: number } | null>(null);
  const [tipos, setTipos] = useState<Record<string, number>>({});
  const [cargandoMas, setCargandoMas] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const filtro: FiltroAsistentes = { texto, estado, tipo: tipo || null, orden };

  const cargar = useCallback(async () => {
    const e = await eventoActivo(db);
    setEvento(e);
    if (!e) return setDatos({ filas: [], total: 0 });
    setTipos(Object.fromEntries((await contarPorTipo(db, e.id)).map((t) => [t.tipo, t.n])));
    setDatos(await listarAsistentes(db, e.id, { texto, estado, tipo: tipo || null, orden }, TANDA));
  }, [db, texto, estado, tipo, orden]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  useEffect(() => {
    const t = setTimeout(() => void cargar(), 250);
    return () => clearTimeout(t);
  }, [texto, cargar]);

  async function mas() {
    if (!evento || !datos) return;
    setCargandoMas(true);
    const s = await listarAsistentes(db, evento.id, filtro, TANDA, datos.filas.length);
    setDatos({ filas: [...datos.filas, ...s.filas], total: s.total });
    setCargandoMas(false);
  }

  async function borrar(a: Asistente) {
    const ok = await confirmar({ titulo: `¿Borrar a ${a.nombre}?`, mensaje: 'Se borran también sus ingresos y lecturas. Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
    if (!ok) return;
    await borrarAsistente(db, a.id);
    await cargar();
    toast({ texto: 'Asistente borrado', icono: 'trash' });
  }

  function menu(a: Asistente) {
    opciones(a.nombre, [
      { icono: 'person', texto: 'Ver ficha y QR', onPress: () => router.push(`/asistente/${a.id}`) },
      ...(puede('editar_asistente') ? [{ icono: 'create' as const, texto: 'Editar datos', onPress: () => router.push(`/asistente-form?id=${a.id}`) }] : []),
      ...(puede('borrar_asistente') ? [{ icono: 'trash' as const, texto: 'Borrar asistente', peligro: true, onPress: () => void borrar(a) }] : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Asistentes"
      subtitulo={evento ? evento.nombre : 'Inscritos del evento'}
      acciones={
        puede('alta_asistente') && evento ? (
          <>
            {puede('importar') ? <BotonRedondo icono="cloud-upload-outline" etiqueta="Importar inscritos" onPress={() => router.push('/importar-inscritos')} /> : null}
            <BotonRedondo icono="person-add-outline" etiqueta="Nuevo asistente" onPress={() => router.push('/asistente-form')} />
          </>
        ) : undefined
      }
    />
  );
  const total = Object.values(tipos).reduce((a, b) => a + b, 0);
  const celda = esTablet ? anchoCelda(anchoUtil, Math.min(columnas, 2)) : undefined;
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
    <Pantalla encabezado={encabezado} barra="asistentes" refreshControl={refresco}>
      {evento ? (
        <Aparece>
        <Hoja relleno={12} className="gap-s">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por nombre, código o empresa" />
          <Chips<Estado>
            etiqueta="Filtrar por estado"
            valor={estado}
            onCambiar={setEstado}
            opciones={[
              { valor: 'todos', texto: 'Todos', contador: total },
              { valor: 'adentro', texto: 'Ingresaron', icono: 'enter-outline', contador: evento?.asistieron },
              { valor: 'pendiente', texto: 'Pendientes', icono: 'time-outline', contador: evento ? total - evento.asistieron : undefined },
            ]}
          />
          <Chips<string> etiqueta="Filtrar por tipo" deslizable valor={tipo} onCambiar={(t) => setTipo(t === tipo ? '' : t)} opciones={[{ valor: '', texto: 'Todos los tipos' }, ...TIPOS.filter((t) => tipos[t]).map((t) => ({ valor: t, texto: NOMBRE_TIPO[t], contador: tipos[t] }))]} />
          <Chips<Orden>
            etiqueta="Ordenar"
            valor={orden}
            onCambiar={setOrden}
            opciones={[
              { valor: 'nombre', texto: 'Nombre', icono: 'text-outline' },
              { valor: 'ingreso', texto: 'Último ingreso', icono: 'time-outline' },
              { valor: 'codigo', texto: 'Código', icono: 'barcode-outline' },
            ]}
          />
        </Hoja>
        </Aparece>
      ) : null}

      {evento === undefined || !datos ? (
        <Cargando filas={6} />
      ) : !evento ? (
        <Aviso titulo="No hay evento" mensaje="Crea un evento para cargar sus inscritos." imagen={imagenes.vacios.eventos} accion={puede('eventos') ? 'Crear evento' : undefined} iconoAccion="add-circle" onAccion={() => router.push('/nuevo')} />
      ) : datos.filas.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={texto || tipo || estado !== 'todos' ? 'Nadie con esos filtros' : 'Todavía no hay inscritos'}
            mensaje={texto || tipo || estado !== 'todos' ? 'Prueba con otra búsqueda o quita los filtros.' : 'Importa la lista desde un CSV para no teclear, o agrega a una persona a mano.'}
            imagen={texto ? imagenes.vacios.busqueda : imagenes.vacios.asistentes}
            accion={puede('importar') && !texto ? 'Importar inscritos' : undefined}
            iconoAccion="cloud-upload"
            onAccion={() => router.push('/importar-inscritos')}
          />
        </Aparece>
      ) : (
        <>
          <Text className="px-s text-[12.5px] text-gris">
            {datos.total} {datos.total === 1 ? 'asistente' : 'asistentes'} · mantén presionado para ver opciones
          </Text>
          <View className={esTablet ? 'flex-row flex-wrap gap-l' : ''}>
            {(esTablet ? [datos.filas.filter((_, i) => i % 2 === 0), datos.filas.filter((_, i) => i % 2 === 1)] : [datos.filas]).map((col, c) => (
              <Aparece key={c} indice={1 + c} style={celda ? { width: celda } : undefined}>
                <Hoja relleno={espacios.l}>
                  {col.map((a, i) => (
                    <View key={a.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaAsistente asistente={a} onPress={() => router.push(`/asistente/${a.id}`)} onLongPress={() => menu(a)} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            ))}
          </View>
          <VerMas restan={datos.total - datos.filas.length} tanda={TANDA} nombre={['asistente', 'asistentes']} onPress={() => void mas()} cargando={cargandoMas} />
        </>
      )}
    </Pantalla>
  );
}
