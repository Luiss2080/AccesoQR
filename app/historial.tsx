import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaLectura } from '../src/components/acceso/FilaLectura';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, VerMas } from '../src/components/ui';
import { eventoActivo, listarPuertas, type EventoResumen } from '../src/db/eventos';
import { listarLecturas, type FilaLectura as Lectura, type FiltroLecturas } from '../src/db/ingresos';
import { tituloDia } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

const TANDA = 60;
type Resultado = NonNullable<FiltroLecturas['resultado']>;

/** Agrupa las lecturas por día local («Hoy», «Ayer», «Martes 22 de diciembre»). */
function porDia(lista: Lectura[]): { dia: string; filas: Lectura[] }[] {
  const grupos: { dia: string; filas: Lectura[] }[] = [];
  for (const l of lista) {
    const dia = hoyISO(new Date(l.fecha));
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.dia === dia) ultimo.filas.push(l);
    else grupos.push({ dia, filas: [l] });
  }
  return grupos;
}

/** Historial de lecturas del evento activo: filtros por resultado y puerta, buscador y grupos por día. */
export default function Historial() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [puertas, setPuertas] = useState<string[]>([]);
  const [resultado, setResultado] = useState<Resultado>('todas');
  const [puerta, setPuerta] = useState<string>('');
  const [texto, setTexto] = useState('');
  const [datos, setDatos] = useState<{ filas: Lectura[]; total: number } | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    const e = await eventoActivo(db);
    setEvento(e);
    if (!e) return setDatos({ filas: [], total: 0 });
    setPuertas((await listarPuertas(db, e.id)).map((p) => p.nombre));
    setDatos(await listarLecturas(db, e.id, { resultado, puerta: puerta || null, texto }, TANDA));
  }, [db, resultado, puerta, texto]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  // Al escribir se espera un poco antes de buscar.
  useEffect(() => {
    const t = setTimeout(() => void cargar(), 250);
    return () => clearTimeout(t);
  }, [texto, cargar]);

  async function mas() {
    if (!evento || !datos) return;
    setCargandoMas(true);
    const siguiente = await listarLecturas(db, evento.id, { resultado, puerta: puerta || null, texto }, TANDA, datos.filas.length);
    setDatos({ filas: [...datos.filas, ...siguiente.filas], total: siguiente.total });
    setCargandoMas(false);
  }

  const encabezado = <EncabezadoApp titulo="Historial" subtitulo={evento ? evento.nombre : 'Lecturas en las puertas'} />;
  const hoy = hoyISO();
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
    <Pantalla encabezado={encabezado} barra="historial" refreshControl={refresco}>
      {evento ? (
        <Aparece>
        <Hoja relleno={12} className="gap-s">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por nombre o código" />
          <Chips<Resultado>
            etiqueta="Filtrar por resultado"
            deslizable
            valor={resultado}
            onCambiar={setResultado}
            opciones={[
              { valor: 'todas', texto: 'Todas' },
              { valor: 'validas', texto: 'Válidas', icono: 'checkmark-circle-outline' },
              { valor: 'reingresos', texto: 'Reingresos', icono: 'repeat-outline' },
              { valor: 'alertas', texto: 'Alertas', icono: 'warning-outline' },
            ]}
          />
          {puertas.length > 1 ? (
            <Chips<string> etiqueta="Filtrar por puerta" deslizable valor={puerta} onCambiar={(p) => setPuerta(p === puerta ? '' : p)} opciones={[{ valor: '', texto: 'Todas las puertas', icono: 'enter-outline' }, ...puertas.map((p) => ({ valor: p, texto: p }))]} />
          ) : null}
        </Hoja>
        </Aparece>
      ) : null}

      {evento === undefined || !datos ? (
        <Cargando filas={6} />
      ) : datos.filas.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={texto || resultado !== 'todas' || puerta ? 'Nada con esos filtros' : 'Todavía no hay lecturas'}
            mensaje={texto || resultado !== 'todas' || puerta ? 'Prueba con otra búsqueda o quita los filtros.' : 'Cada código que se lee en una puerta queda aquí, con su resultado, la puerta y la hora.'}
            imagen={texto ? imagenes.vacios.busqueda : imagenes.vacios.ingresos}
            accion={evento ? 'Ir al escáner' : undefined}
            iconoAccion="qr-code"
            onAccion={() => router.push('/lectura-qr-sin-conexion')}
          />
        </Aparece>
      ) : (
        <>
          <Text className="px-s text-[12.5px] text-gris">
            {datos.total} {datos.total === 1 ? 'lectura' : 'lecturas'}
          </Text>
          {porDia(datos.filas).map((g, n) => (
            <Aparece key={g.dia} indice={Math.min(n + 1, 4)}>
              <Text className="mb-s px-s font-extra text-[14px] text-tinta">{tituloDia(g.dia, hoy)}</Text>
              <Hoja relleno={espacios.l}>
                {g.filas.map((l, i) => (
                  <View key={l.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaLectura lectura={l} onPress={l.asistente_id ? () => router.push(`/asistente/${l.asistente_id}`) : undefined} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ))}
          <VerMas restan={datos.total - datos.filas.length} tanda={TANDA} nombre={['lectura', 'lecturas']} onPress={() => void mas()} cargando={cargandoMas} />
        </>
      )}
    </Pantalla>
  );
}
