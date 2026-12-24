import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { actualizarEvento, codigoLibre, crearEvento, elegirEventoActivo, MENSAJE_CODIGO_EXISTE, obtenerEvento } from '../src/db/eventos';
import { sumarDias } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { normalizarCodigo, validarCodigoEvento } from '../src/lib/qr';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'codigo' | 'fecha' | 'hora' | 'puertas', string>>;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Sugiere un código corto a partir del nombre: «Expo Feria 2026» → «EXPOF26». */
function sugerirCodigo(nombre: string, fecha: string): string {
  const letras = nombre.normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase().split(/\s+/).filter(Boolean);
  const base = (letras[0] ?? 'EV').slice(0, 4) + letras.slice(1).map((p) => p[0]).join('');
  return (base.slice(0, 8) + fecha.slice(2, 4)).slice(0, 12);
}

/** Crear o editar un evento: datos, puertas y la regla de reingreso (RP-04). */
export default function NuevoEvento() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id?: string }>().id) || null;
  const { toast, avisar } = useDialogos();
  const [listo, setListo] = useState(!id);
  const [conEntradas, setConEntradas] = useState(false);
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState<string | null>(hoyISO());
  const [lugar, setLugar] = useState('');
  const [codigo, setCodigo] = useState('');
  const [codigoTocado, setCodigoTocado] = useState(false);
  const [inicio, setInicio] = useState('');
  const [fin, setFin] = useState('');
  const [reingreso, setReingreso] = useState(false);
  const [maximo, setMaximo] = useState(0);
  const [puertas, setPuertas] = useState<string[]>(['Puerta principal']);
  const [nuevaPuerta, setNuevaPuerta] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!id) return;
    void obtenerEvento(db, id).then((e) => {
      if (e) {
        setNombre(e.nombre);
        setFecha(e.fecha);
        setLugar(e.lugar ?? '');
        setCodigo(e.codigo);
        setCodigoTocado(true);
        setInicio(e.hora_inicio ?? '');
        setFin(e.hora_fin ?? '');
        setReingreso(!!e.reingreso);
        setMaximo(e.max_reingresos);
        setConEntradas(e.inscritos > 0);
      }
      setListo(true);
    });
  }, [db, id]);

  function cambiarNombre(t: string) {
    setNombre(t);
    if (!codigoTocado && fecha) setCodigo(sugerirCodigo(t, fecha));
  }

  function sumarPuerta() {
    const p = nuevaPuerta.trim();
    if (!p) return;
    if (puertas.some((x) => x.toLowerCase() === p.toLowerCase())) return setErrores({ ...errores, puertas: 'Esa puerta ya está en la lista' });
    setPuertas([...puertas, p]);
    setNuevaPuerta('');
    setErrores({ ...errores, puertas: undefined });
  }

  async function guardar() {
    const e: Errores = {};
    if (nombre.trim().length < 3) e.nombre = 'Escribe el nombre del evento (al menos 3 letras)';
    const c = validarCodigoEvento(codigo);
    if (c) e.codigo = c;
    else if (!(await codigoLibre(db, normalizarCodigo(codigo), id ?? undefined))) e.codigo = MENSAJE_CODIGO_EXISTE;
    if (!fecha) e.fecha = 'Elige la fecha';
    if ((inicio && !HORA.test(inicio)) || (fin && !HORA.test(fin))) e.hora = 'Usa el formato 24 h, por ejemplo 09:00';
    else if (inicio && fin && fin <= inicio) e.hora = 'La hora de cierre debe ser después de la de apertura';
    if (!id && !puertas.length) e.puertas = 'Agrega al menos una puerta';
    setErrores(e);
    if (Object.keys(e).length || !fecha) return;
    setGuardando(true);
    const datos = { nombre: nombre.trim(), fecha, lugar: lugar.trim() || null, codigo: normalizarCodigo(codigo), reingreso, maxReingresos: reingreso ? maximo : 0, horaInicio: inicio || null, horaFin: fin || null, puertas };
    try {
      if (id) {
        await actualizarEvento(db, id, datos);
        toast({ texto: 'Evento guardado', icono: 'checkmark-circle' });
        router.back();
      } else {
        const nuevo = await crearEvento(db, datos);
        await elegirEventoActivo(db, nuevo);
        toast({ texto: 'Evento creado. Ahora importa a los inscritos.', icono: 'checkmark-circle' });
        router.replace(`/detalle/${nuevo}`);
      }
    } catch (err) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo={id ? 'Editar evento' : 'Nuevo evento'} subtitulo="Datos, puertas y reingresos" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/eventos'))} />;
  if (!listo) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-l">
          <TituloSeccion titulo="El evento" subtitulo="Lo que verán las puertas" />
          <Campo etiqueta="Nombre" icono="calendar" placeholder="Ej.: Expo Feria del Oriente 2026" value={nombre} onChangeText={cambiarNombre} error={errores.nombre} maxLength={80} />
          <SelectorFecha etiqueta="Fecha" valor={fecha} onCambiar={setFecha} minimo={id ? undefined : sumarDias(hoyISO(), -30)} maximo={sumarDias(hoyISO(), 730)} />
          {errores.fecha ? <Text className="text-[13px] text-peligro">{errores.fecha}</Text> : null}
          <Campo etiqueta="Lugar (opcional)" icono="location" placeholder="Ej.: Pabellón central" value={lugar} onChangeText={setLugar} maxLength={80} />
          <Campo
            etiqueta="Código del evento"
            icono="pricetag"
            value={codigo}
            onChangeText={(t) => {
              setCodigo(t.toUpperCase());
              setCodigoTocado(true);
            }}
            error={errores.codigo}
            autoCapitalize="characters"
            maxLength={12}
            editable={!conEntradas}
            ayuda={conEntradas ? 'Ya hay entradas emitidas con este código: no se puede cambiar.' : 'Va dentro de cada QR: un QR de otro evento se rechaza en la puerta.'}
          />
          <View className="flex-row gap-m">
            <View className="flex-1">
              <Campo etiqueta="Abre (opcional)" icono="time" placeholder="09:00" value={inicio} onChangeText={setInicio} keyboardType="numbers-and-punctuation" maxLength={5} />
            </View>
            <View className="flex-1">
              <Campo etiqueta="Cierra (opcional)" icono="time-outline" placeholder="18:00" value={fin} onChangeText={setFin} keyboardType="numbers-and-punctuation" maxLength={5} />
            </View>
          </View>
          {errores.hora ? <Text className="text-[13px] text-peligro">{errores.hora}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Reingreso" subtitulo="¿Se puede salir y volver a entrar?" />
          <Interruptor icono="repeat" texto="Permitir reingreso" detalle={reingreso ? 'Volver a entrar no es alerta: queda como reingreso.' : 'La segunda lectura de una entrada es alerta de repetido.'} valor={reingreso} onCambiar={setReingreso} />
          {reingreso ? (
            <View className="gap-s">
              <Text className="font-negrita text-[14px] text-tinta">Reingresos por persona</Text>
              <Chips<number>
                etiqueta="Máximo de reingresos"
                valor={maximo}
                onCambiar={setMaximo}
                opciones={[
                  { valor: 0, texto: 'Sin límite' },
                  { valor: 1, texto: '1' },
                  { valor: 2, texto: '2' },
                  { valor: 3, texto: '3' },
                  { valor: 5, texto: '5' },
                ]}
              />
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {!id ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.l} className="gap-m">
            <TituloSeccion titulo="Puertas" subtitulo="Cada ingreso guarda por qué puerta entró" />
            <View className="flex-row flex-wrap gap-s">
              {puertas.map((p) => (
                <Pressable key={p} onPress={() => setPuertas(puertas.filter((x) => x !== p))} accessibilityRole="button" accessibilityLabel={`Quitar ${p}`} className="min-h-[40px] flex-row items-center gap-[6px] rounded-pildora bg-marca-suave px-[14px]">
                  <Ionicons name="enter-outline" size={16} color={pal.acento} />
                  <Text className="font-negrita text-[14px] text-acento">{p}</Text>
                  <Ionicons name="close" size={16} color={pal.acento} />
                </Pressable>
              ))}
            </View>
            <Campo etiqueta="Agregar puerta" icono="add-circle" placeholder="Ej.: Acceso VIP" value={nuevaPuerta} onChangeText={setNuevaPuerta} onSubmitEditing={sumarPuerta} returnKeyType="done" error={errores.puertas} maxLength={40} />
            <BotonDegradado texto="Agregar puerta" icono="add" variante="contorno" onPress={sumarPuerta} />
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={3}>
        <BotonDegradado texto={id ? 'Guardar cambios' : 'Crear evento'} icono="checkmark-circle-outline" onPress={() => void guardar()} cargando={guardando} />
      </Aparece>
    </Pantalla>
  );
}
