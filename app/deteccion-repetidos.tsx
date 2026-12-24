import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { FilaLectura } from '../src/components/acceso/FilaLectura';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, Insignia, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { eventoActivo, obtenerEvento, type EventoResumen } from '../src/db/eventos';
import { listarLecturas, marcarRevisada, type FilaLectura as Lectura } from '../src/db/ingresos';
import { ES_ALERTA, PRESENTACION, type Estado } from '../src/lib/acceso';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todas' | Estado;

/** Pantalla de alerta (HU-04): entradas repetidas con la hora y la puerta del primer ingreso, y los códigos rechazados. */
export default function DeteccionRepetidos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { opciones, toast } = useDialogos();
  const param = Number(useLocalSearchParams<{ evento?: string }>().evento) || null;
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [lista, setLista] = useState<Lectura[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [sinRevisar, setSinRevisar] = useState(true);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    const e = param ? await obtenerEvento(db, param) : await eventoActivo(db);
    setEvento(e);
    if (!e) return setLista([]);
    const { filas } = await listarLecturas(db, e.id, { resultado: 'alertas' }, 500);
    setLista(filas);
  }, [db, param]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const visibles = (lista ?? []).filter((l) => (filtro === 'todas' || l.resultado === filtro) && (!sinRevisar || !l.revisada));
  const cuenta = (e: Estado) => (lista ?? []).filter((l) => l.resultado === e && (!sinRevisar || !l.revisada)).length;
  const pendientes = (lista ?? []).filter((l) => !l.revisada);

  async function revisar(l: Lectura, revisada: boolean) {
    await marcarRevisada(db, l.id, revisada);
    await cargar();
    if (revisada) toast({ texto: 'Alerta revisada', icono: 'checkmark-done', accion: { texto: 'Deshacer', onPress: () => void marcarRevisada(db, l.id, false).then(cargar) } });
  }

  async function revisarTodas() {
    const ids = pendientes.map((l) => l.id);
    if (!ids.length) return;
    for (const id of ids) await marcarRevisada(db, id, true);
    await cargar();
    toast({ texto: `${ids.length} ${ids.length === 1 ? 'alerta revisada' : 'alertas revisadas'}`, icono: 'checkmark-done', accion: { texto: 'Deshacer', onPress: () => void Promise.all(ids.map((id) => marcarRevisada(db, id, false))).then(cargar) } });
  }

  function menu(l: Lectura) {
    opciones(l.nombre ?? `Código ${l.codigo}`, [
      ...(l.asistente_id ? [{ icono: 'person' as const, texto: 'Ver ficha del asistente', onPress: () => router.push(`/asistente/${l.asistente_id}`) }] : []),
      l.revisada ? { icono: 'eye-off' as const, texto: 'Marcar como sin revisar', onPress: () => void revisar(l, false) } : { icono: 'checkmark-done' as const, texto: 'Marcar como revisada', onPress: () => void revisar(l, true) },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Alertas de entradas"
      subtitulo={evento ? evento.nombre : 'Detección de repetidos'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={<BotonRedondo icono="checkmark-done" etiqueta="Marcar todas como revisadas" onPress={() => void revisarTodas()} />}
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
    <Pantalla encabezado={encabezado} refreshControl={refresco}>
      {evento === undefined || !lista ? (
        <Cargando filas={4} />
      ) : !evento ? (
        <Aviso titulo="No hay evento" mensaje="Crea un evento para ver sus alertas." imagen={imagenes.vacios.eventos} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                <Image source={imagenes.ilustraciones.alerta} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                <View className="flex-1 gap-xs">
                  <Text className="font-extra text-[28px] text-tinta">{pendientes.length}</Text>
                  <Text className="text-[13.5px] text-gris">{pendientes.length === 1 ? 'alerta sin revisar' : 'alertas sin revisar'} de {lista.length} en total</Text>
                </View>
              </View>
              <Text className="text-[13px] leading-[19px] text-gris">
                {evento.reingreso
                  ? `Este evento permite reingresos${evento.max_reingresos ? ` (hasta ${evento.max_reingresos})` : ''}: volver a entrar no es alerta. Solo se alerta si se acaban los reingresos o el código no es válido.`
                  : 'Este evento no permite reingresos: una entrada leída dos veces es alerta, con la hora y la puerta del primer ingreso.'}
              </Text>
              <Insignia texto={evento.reingreso ? 'Reingreso permitido' : 'Sin reingreso'} tono={evento.reingreso ? 'marca' : 'neutro'} icono="repeat" />
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja relleno={12} className="gap-s">
              <Chips<Filtro>
                etiqueta="Tipo de alerta"
                deslizable
                valor={filtro}
                onCambiar={setFiltro}
                opciones={[{ valor: 'todas' as Filtro, texto: 'Todas' }, ...ES_ALERTA.map((e) => ({ valor: e as Filtro, texto: PRESENTACION[e].titulo, contador: cuenta(e) }))]}
              />
              <Chips<'si' | 'no'>
                etiqueta="Estado de revisión"
                valor={sinRevisar ? 'si' : 'no'}
                onCambiar={(v) => setSinRevisar(v === 'si')}
                opciones={[
                  { valor: 'si', texto: 'Sin revisar', icono: 'eye-outline' },
                  { valor: 'no', texto: 'Todas', icono: 'list-outline' },
                ]}
              />
            </Hoja>
          </Aparece>

          {visibles.length === 0 ? (
            <Aparece indice={2}>
              <Aviso
                titulo={sinRevisar ? 'Nada que revisar' : 'Sin alertas en este evento'}
                mensaje="Cuando una entrada se use dos veces o llegue un código de otro evento, alterado o sin inscripción, aparece aquí con su puerta y su hora."
                imagen={imagenes.vacios.alertas}
                accion="Ir al escáner"
                iconoAccion="qr-code"
                onAccion={() => router.push('/lectura-qr-sin-conexion')}
              />
            </Aparece>
          ) : (
            <Aparece indice={2}>
              <Hoja relleno={0} className="overflow-hidden">
                {visibles.map((l, i) => (
                  <View key={l.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaDeslizable acciones={[{ texto: l.revisada ? 'Sin revisar' : 'Revisada', icono: l.revisada ? 'eye-off' : 'checkmark-done', color: pal.acento, onPress: () => void revisar(l, !l.revisada) }]}>
                      <View className="bg-superficie px-l">
                        <FilaLectura lectura={l} mostrarDetalle onPress={() => menu(l)} />
                      </View>
                    </FilaDeslizable>
                  </View>
                ))}
              </Hoja>
              <Text className="mt-s text-center text-[12.5px] text-gris">Desliza una alerta a la izquierda para marcarla como revisada, o tócala para ver opciones.</Text>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
