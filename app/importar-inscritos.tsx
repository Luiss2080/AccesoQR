import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { VistaPrevia } from '../src/components/importar/VistaPrevia';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { aplicarImportacion, codigosDelEvento, existentesParaImportar, listarImportaciones, type Importacion } from '../src/db/asistentes';
import { eventoActivo, obtenerEvento, type EventoResumen } from '../src/db/eventos';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { fechaAmigable } from '../src/lib/fechas';
import { leerCsv, planificar, PLANTILLA_CSV, resumenPlan, type Plan } from '../src/lib/importar';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Importar inscritos desde CSV (HU-01): vista previa con filas rechazadas y su motivo; reimportar actualiza sin duplicar (RP-01). */
export default function ImportarInscritos() {
  const db = useSQLiteContext();
  const param = Number(useLocalSearchParams<{ evento?: string }>().evento) || null;
  const { avisar, confirmar, toast } = useDialogos();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [historial, setHistorial] = useState<Importacion[]>([]);
  const [archivo, setArchivo] = useState('');
  const [pegado, setPegado] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    const e = param ? await obtenerEvento(db, param) : await eventoActivo(db);
    setEvento(e);
    if (e) setHistorial(await listarImportaciones(db, e.id));
  }, [db, param]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function revisar(texto: string, nombre: string) {
    if (!evento) return;
    setError(null);
    const leido = leerCsv(texto, await codigosDelEvento(db, evento.id));
    if ('error' in leido) {
      setPlan(null);
      return setError(leido.error);
    }
    setArchivo(nombre);
    setPlan(planificar(leido, await existentesParaImportar(db, evento.id)));
  }

  async function elegir() {
    try {
      const f = await elegirArchivoTexto();
      if (f) await revisar(f.texto, f.nombre);
    } catch (e) {
      void avisar({ titulo: 'No se pudo leer el archivo', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  async function importar() {
    if (!evento || !plan) return;
    const r = resumenPlan(plan);
    if (!r.nuevas && !r.actualiza) return void avisar({ titulo: 'Nada que importar', mensaje: 'Todas las filas válidas ya están cargadas igual.', tipo: 'info' });
    if (r.rechazadas) {
      const ok = await confirmar({ titulo: `Hay ${r.rechazadas} ${r.rechazadas === 1 ? 'fila rechazada' : 'filas rechazadas'}`, mensaje: 'Se importan las demás. Las rechazadas no se cargan: corrígelas en el archivo y vuelve a importarlo, no se duplica nada.', textoAceptar: 'Importar las válidas' });
      if (!ok) return;
    }
    setGuardando(true);
    try {
      const res = await aplicarImportacion(db, evento.id, plan, archivo || 'Texto pegado');
      toast({ texto: `${res.nuevas} nuevas y ${res.actualizadas} actualizadas`, icono: 'checkmark-circle' });
      setPlan(null);
      setPegado('');
      await cargar();
    } catch (e) {
      void avisar({ titulo: 'No se pudo importar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo="Importar inscritos" subtitulo={evento?.nombre ?? 'Desde un archivo CSV'} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  if (evento === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  if (!evento) return <Pantalla encabezado={encabezado}><Aviso titulo="Primero crea un evento" mensaje="Los inscritos se cargan dentro de un evento." imagen={imagenes.vacios.eventos} accion="Crear evento" iconoAccion="add-circle" onAccion={() => router.replace('/nuevo')} /></Pantalla>;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Image source={imagenes.ilustraciones.importar} style={{ width: 96, height: 96 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1 gap-xs">
              <Text className="font-extra text-[17px] text-tinta">Tu lista, sin teclear</Text>
              <Text className="text-[13px] leading-[19px] text-gris">Columnas: codigo, nombre, tipo, empresa, correo y consentimiento. Separado por punto y coma o coma. Solo el nombre es obligatorio.</Text>
            </View>
          </View>
          <BotonDegradado texto="Elegir archivo CSV" icono="document-attach-outline" onPress={() => void elegir()} />
          <BotonDegradado texto="Descargar plantilla" icono="download-outline" variante="contorno" onPress={() => void compartirTexto('plantilla-inscritos.csv', PLANTILLA_CSV, 'text/csv')} />
          {error ? <Text className="text-[13.5px] text-peligro">{error}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="O pega el texto" subtitulo="Copiado de una planilla, con la cabecera" />
          <Campo etiqueta="Filas del CSV" icono="clipboard" multiline numberOfLines={5} placeholder={'nombre;tipo;empresa\nAna Rojas;VIP;Distribuidora del Valle'} value={pegado} onChangeText={setPegado} autoCapitalize="none" autoCorrect={false} />
          <BotonDegradado texto="Revisar texto pegado" icono="eye-outline" variante="contorno" deshabilitado={!pegado.trim()} onPress={() => void revisar(pegado, 'Texto pegado')} />
        </Hoja>
      </Aparece>

      {plan ? (
        <Aparece indice={2} style={{ gap: espacios.l }}>
          <VistaPrevia plan={plan} />
          <BotonDegradado texto="Importar a la lista" icono="cloud-upload-outline" onPress={() => void importar()} cargando={guardando} />
        </Aparece>
      ) : null}

      <Aparece indice={3}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Importaciones anteriores" subtitulo={`${evento.inscritos} inscritos en total`} />
          {historial.length === 0 ? (
            <Text className="py-s text-[13.5px] text-gris">Todavía no importaste ningún archivo en este evento.</Text>
          ) : (
            historial.map((h, i) => <FilaDato key={h.id} etiqueta={`${h.archivo} · ${fechaAmigable(h.fecha.slice(0, 10))}`} valor={`+${h.nuevas} · ${h.actualizadas} act. · ${h.rechazadas} rech.`} separador={i < historial.length - 1} />)
          )}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
