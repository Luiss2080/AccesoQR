import { Ionicons } from '@expo/vector-icons';
import { useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesion } from '../src/auth';
import { Manual } from '../src/components/escaner/Manual';
import { Resultado } from '../src/components/escaner/Resultado';
import { useRespuesta } from '../src/components/escaner/useRespuesta';
import { Visor } from '../src/components/escaner/Visor';
import { Text } from '../src/components/Texto';
import { Aviso, BotonDegradado, Cargando, HojaApp, OpcionHoja } from '../src/components/ui';
import { guardarAjuste, leerAjuste } from '../src/db/ajustes';
import { eventoActivo, listarPuertas, type EventoResumen, type Puerta } from '../src/db/eventos';
import { contadores, procesarLectura, type Lectura } from '../src/db/ingresos';
import { PRESENTACION } from '../src/lib/acceso';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';

const enWeb = Platform.OS === 'web';

/** Escáner a pantalla completa con sonido (HU-02): valida sin internet, detecta repetidos (HU-04) y controla reingresos. */
export default function Escaner() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { continuo } = usePreferencias();
  const responder = useRespuesta();
  const { top, bottom } = useSafeAreaInsets();
  const { ancho, alto } = useDiseno();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [puertas, setPuertas] = useState<Puerta[]>([]);
  const [puerta, setPuerta] = useState('');
  const [elegirPuerta, setElegirPuerta] = useState(false);
  const [manual, setManual] = useState(enWeb);
  const [linterna, setLinterna] = useState(false);
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [cuenta, setCuenta] = useState<{ adentro: number; inscritos: number; enPuerta: number } | null>(null);
  const [atras, setAtras] = useState<number | null>(null);
  const ocupado = useRef(false);

  const actualizarCuenta = useCallback(async (e: EventoResumen, p: string) => setCuenta(await contadores(db, e.id, p)), [db]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const e = await eventoActivo(db);
        setEvento(e);
        if (!e) return;
        const lista = await listarPuertas(db, e.id);
        setPuertas(lista);
        const guardada = await leerAjuste(db, `puerta:${e.id}`);
        const elegida = [guardada, usuario?.puerta].find((p) => p && lista.some((x) => x.nombre === p)) ?? lista[0]?.nombre ?? 'Puerta principal';
        setPuerta(elegida);
        await actualizarCuenta(e, elegida);
      })();
    }, [db, usuario?.puerta, actualizarCuenta]),
  );

  const siguiente = useCallback(() => {
    setLectura(null);
    setAtras(null);
    // Pausa corta: el mismo QR sigue frente a la cámara un instante.
    setTimeout(() => (ocupado.current = false), 600);
  }, []);

  // Lectura continua: tras una entrada válida, vuelve sola a los 2 segundos.
  useEffect(() => {
    if (atras == null) return;
    if (atras <= 0) return siguiente();
    const t = setTimeout(() => setAtras((n) => (n == null ? null : n - 1)), 1000);
    return () => clearTimeout(t);
  }, [atras, siguiente]);

  async function leer(texto: string) {
    if (!evento || ocupado.current) return;
    ocupado.current = true;
    try {
      const r = await procesarLectura(db, evento, texto, puerta, usuario?.usuario ?? 'puerta');
      if (r.resultado.estado === 'vacio') {
        ocupado.current = false;
        return;
      }
      responder(PRESENTACION[r.resultado.estado].tono);
      setLectura(r);
      setAtras(continuo && (r.resultado.estado === 'valido' || r.resultado.estado === 'reingreso' || r.resultado.estado === 'doble_lectura') ? 2 : null);
      await actualizarCuenta(evento, puerta);
    } catch (e) {
      console.error(e);
      ocupado.current = false;
    }
  }

  async function cambiarPuerta(p: string) {
    setElegirPuerta(false);
    setPuerta(p);
    if (evento) {
      await guardarAjuste(db, `puerta:${evento.id}`, p);
      await actualizarCuenta(evento, p);
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (evento === undefined) return <View className="flex-1 bg-noche-fondo pt-[120px]"><Cargando filas={2} /></View>;
  if (!evento) {
    return (
      <View className="flex-1 justify-center bg-fondo px-l" style={{ paddingTop: top }}>
        <Aviso titulo="No hay evento para escanear" mensaje="Crea un evento e importa sus inscritos para empezar a validar entradas." imagen={imagenes.vacios.eventos} accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
      </View>
    );
  }

  const camaraLista = !enWeb && !manual && permiso?.granted;
  const lado = Math.min(ancho * 0.7, alto * 0.38, 320);
  return (
    <View className="flex-1 bg-noche-fondo">
      {camaraLista ? <Visor activo={!lectura} linterna={linterna} onLeer={(t) => void leer(t)} lado={lado} /> : null}

      <View className="z-[2] w-full max-w-contenido flex-row items-center gap-s self-center px-l" style={{ paddingTop: top + 10 }}>
        <Pressable onPress={volver} accessibilityRole="button" accessibilityLabel="Volver" className="h-[46px] w-[46px] items-center justify-center rounded-pildora bg-black/45">
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View className="flex-1">
          <Text className="font-extra text-[16px] text-white" numberOfLines={1}>
            {evento.nombre}
          </Text>
          <Text className="text-[12.5px] text-white/80">
            {cuenta ? `${cuenta.adentro} de ${cuenta.inscritos} adentro · ${cuenta.enPuerta} por esta puerta` : 'Sin conexión: valida en el teléfono'}
          </Text>
        </View>
        {!enWeb && !manual ? (
          <Pressable onPress={() => setLinterna((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: linterna }} accessibilityLabel="Linterna" className="h-[46px] w-[46px] items-center justify-center rounded-pildora bg-black/45">
            <Ionicons name={linterna ? 'flashlight' : 'flashlight-outline'} size={22} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>

      <View className="z-[2] flex-1 items-center justify-center px-l">
        {camaraLista ? null : !enWeb && !manual && permiso && !permiso.granted ? (
          <View className="w-full max-w-hoja items-center gap-m rounded-tarjeta bg-superficie p-xl">
            <Image source={imagenes.ilustraciones.sinCamara} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-center font-extra text-[18px] text-tinta">Permite la cámara para leer los QR</Text>
            <Text className="text-center text-[14px] text-gris">Si no quieres darla, escribe el código impreso en la entrada: se valida igual, sin conexión.</Text>
            <BotonDegradado texto="Permitir cámara" icono="camera-outline" onPress={() => void pedirPermiso()} className="w-full" />
            <BotonDegradado texto="Escribir código" icono="keypad-outline" variante="contorno" onPress={() => setManual(true)} className="w-full" />
          </View>
        ) : manual ? (
          <Manual evento={evento} onLeer={(t) => void leer(t)} onCamara={enWeb ? undefined : () => setManual(false)} />
        ) : null}
      </View>

      <View className="z-[2] w-full max-w-hoja flex-row gap-s self-center px-l" style={{ paddingBottom: bottom + 14 }}>
        <Pressable onPress={() => setElegirPuerta(true)} accessibilityRole="button" accessibilityLabel={`Puerta: ${puerta}. Cambiar`} className="min-h-[52px] flex-1 flex-row items-center gap-s rounded-pildora bg-black/55 px-l">
          <Ionicons name="enter-outline" size={20} color="#FFFFFF" />
          <Text className="flex-1 font-extra text-[14.5px] text-white" numberOfLines={1}>
            {puerta}
          </Text>
          <Ionicons name="chevron-down" size={18} color="#FFFFFF" />
        </Pressable>
        {!enWeb && camaraLista ? (
          <Pressable onPress={() => setManual(true)} accessibilityRole="button" accessibilityLabel="Escribir código" className="min-h-[52px] flex-row items-center gap-s rounded-pildora bg-black/55 px-l">
            <Ionicons name="keypad-outline" size={20} color="#FFFFFF" />
            <Text className="font-extra text-[14.5px] text-white">Escribir</Text>
          </Pressable>
        ) : null}
      </View>

      {lectura ? (
        <Resultado lectura={lectura} cuentaAtras={atras} onSiguiente={siguiente} onVerAsistente={lectura.asistente ? () => router.push(`/asistente/${lectura.asistente!.id}`) : undefined} />
      ) : null}

      <HojaApp visible={elegirPuerta} titulo="¿En qué puerta estás?" subtitulo="Cada ingreso guarda su puerta" onCerrar={() => setElegirPuerta(false)}>
        <View className="gap-xs pt-s">
          {puertas.map((p) => (
            <OpcionHoja key={p.id} icono="enter" texto={p.nombre} detalle={`${p.ingresos} ingresos`} elegida={p.nombre === puerta} onPress={() => void cambiarPuerta(p.nombre)} />
          ))}
        </View>
      </HojaApp>
    </View>
  );
}
