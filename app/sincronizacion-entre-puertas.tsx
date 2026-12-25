import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../src/auth';
import { horaCorta } from '../src/components/acceso/tonos';
import { FormServidor } from '../src/components/sync/FormServidor';
import { useSincronizar } from '../src/components/sync/useSincronizar';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Interruptor, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { eventoActivo, type EventoResumen } from '../src/db/eventos';
import { aplicarRemotos, armarPaquete, estadoSync, type EstadoSync } from '../src/db/sincronizacion';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { leerPaquete } from '../src/lib/sincronizar';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

/** Sincronización entre puertas (HU-03): por el servidor de la organización o, sin internet, con un paquete de archivo. */
export default function SincronizacionPuertas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { sincronizarSolo, cambiar } = usePreferencias();
  const { avisar, toast } = useDialogos();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [sync, setSync] = useState<EstadoSync | null>(null);
  const [formulario, setFormulario] = useState(false);

  const cargar = useCallback(async () => {
    const e = await eventoActivo(db);
    setEvento(e);
    if (e) setSync(await estadoSync(db, e.id));
  }, [db]);
  const { estado, sincronizar } = useSincronizar(evento ?? null, sincronizarSolo, () => void cargar());

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function ahora() {
    const r = await sincronizar();
    if (r) toast({ texto: `${r.enviados} enviados y ${r.recibidos} recibidos${r.conflictos ? ` · ${r.conflictos} conflictos` : ''}`, icono: 'cloud-done' });
  }

  async function compartir() {
    if (!evento) return;
    const p = await armarPaquete(db, evento);
    await compartirTexto(`puerta-${evento.codigo}-${p.dispositivo}.json`, JSON.stringify(p), 'application/json');
  }

  async function recibir() {
    if (!evento) return;
    try {
      const f = await elegirArchivoTexto();
      if (!f) return;
      const p = leerPaquete(f.texto, evento.codigo);
      const { fusion, sinInscrito } = await aplicarRemotos(db, evento, p.ingresos);
      await cargar();
      void avisar({
        titulo: 'Paquete recibido',
        mensaje: `${fusion.nuevos.length - sinInscrito} ingresos nuevos de otra puerta.${fusion.conflictos.length ? ` ${fusion.conflictos.length} conflictos: se conservó el primer ingreso y quedan en Alertas.` : ''}${sinInscrito ? ` ${sinInscrito} códigos no están inscritos en este teléfono: importa la misma lista.` : ''}`,
        tipo: 'exito',
      });
    } catch (e) {
      void avisar({ titulo: 'No se pudo recibir', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  const encabezado = <EncabezadoApp titulo="Sincronizar puertas" subtitulo={evento?.nombre ?? 'Junta los ingresos de todas las puertas'} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  if (evento === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  if (!evento || !sync) return <Pantalla encabezado={encabezado}><Aviso titulo="No hay evento" mensaje="Crea un evento para sincronizar sus puertas." imagen={imagenes.vacios.eventos} /></Pantalla>;

  const al_dia = sync.pendientes === 0;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Image source={imagenes.ilustraciones.sincronizar} style={{ width: 92, height: 92 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1 gap-xs">
              <View className="flex-row items-center gap-s">
                <Ionicons name={al_dia ? 'cloud-done' : 'cloud-upload'} size={22} color={al_dia ? pal.exito : pal.aviso} />
                <Text className="font-extra text-[18px] text-tinta">{al_dia ? 'Todo compartido' : `${sync.pendientes} sin compartir`}</Text>
              </View>
              <Text className="text-[13px] leading-[19px] text-gris">{sync.ultimo ? `Última sincronización: ${horaCorta(sync.ultimo)}` : 'Todavía no se sincronizó este evento.'} El escáner sigue validando aunque no haya internet.</Text>
            </View>
          </View>
          {estado.error ? (
            <View className="flex-row items-start gap-s rounded-boton bg-aviso-suave p-m">
              <Ionicons name="wifi-outline" size={18} color={pal.aviso} />
              <Text className="flex-1 text-[13px] leading-[19px] text-tinta">
                {estado.error}
                {estado.proximo ? ` Nuevo intento a las ${horaCorta(new Date(estado.proximo).toISOString())}.` : ''}
              </Text>
            </View>
          ) : null}
          <BotonDegradado texto="Sincronizar ahora" icono="sync-outline" onPress={() => void ahora()} cargando={estado.trabajando} deshabilitado={!sync.servidor} />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Este teléfono" subtitulo={`Identificador: ${sync.dispositivo.toUpperCase()}`} />
          <FilaDato etiqueta="Ingresos sin compartir" valor={String(sync.pendientes)} color={sync.pendientes ? pal.aviso : undefined} />
          <FilaDato etiqueta="Ingresos ya compartidos" valor={String(sync.enviados)} />
          <FilaDato etiqueta="Recibidos de otras puertas" valor={String(sync.recibidos)} />
          <FilaDato etiqueta="Conflictos resueltos" valor={String(sync.conflictos)} separador={false} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Por internet" subtitulo={sync.servidor ? sync.servidor : 'Sin servidor configurado'} accion={puede('configurar') ? (sync.servidor ? 'Cambiar' : 'Configurar') : undefined} onAccion={() => setFormulario(true)} />
          <Interruptor icono="timer-outline" texto="Sincronizar solo cada minuto" detalle="Mientras esta pantalla esté abierta y haya servidor." valor={sincronizarSolo} onCambiar={(v) => cambiar('sincronizarSolo', v)} />
          {!sync.servidor && !puede('configurar') ? <Text className="text-[13px] text-gris">Pídele al organizador que configure el servidor, o usa el paquete de archivo.</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Sin internet" subtitulo="Pasa un paquete entre teléfonos (Bluetooth, cable o mensajería)" />
          <Text className="text-[13px] leading-[19px] text-gris">Si la misma entrada ingresó por dos puertas, se conserva el primer ingreso y el otro queda como alerta (RP-03).</Text>
          <BotonDegradado texto="Compartir mis ingresos" icono="share-outline" variante="contorno" onPress={() => void compartir()} />
          <BotonDegradado texto="Recibir paquete de otra puerta" icono="download-outline" variante="contorno" onPress={() => void recibir()} />
          {sync.conflictos ? <BotonDegradado texto="Ver conflictos en Alertas" icono="warning-outline" variante="contorno" onPress={() => router.push('/deteccion-repetidos')} /> : null}
        </Hoja>
      </Aparece>

      <FormServidor
        visible={formulario}
        onCerrar={(guardado) => {
          setFormulario(false);
          if (guardado) void cargar();
        }}
      />
    </Pantalla>
  );
}
