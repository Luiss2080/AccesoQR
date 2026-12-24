import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { CodigoQR } from '../../src/components/acceso/CodigoQR';
import { horaCorta } from '../../src/components/acceso/tonos';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { leerAjuste } from '../../src/db/ajustes';
import { borrarAsistente, ingresosDeAsistente, obtenerAsistente, type Asistente, type IngresoAsistente } from '../../src/db/asistentes';
import { listarPuertas, obtenerEvento, type EventoResumen } from '../../src/db/eventos';
import { autorizarReingreso, registrarIngresoManual } from '../../src/db/manual';
import { compartirPdf } from '../../src/lib/archivos';
import { htmlEntrada, svgQR } from '../../src/lib/documentos';
import { fechaAmigable } from '../../src/lib/fechas';
import { trazoQR } from '../../src/lib/matrizQR';
import { contenidoQR } from '../../src/lib/qr';
import { nombreTipo } from '../../src/lib/tipos';
import { PRESENTACION } from '../../src/lib/acceso';
import { useDiseno } from '../../src/ui/diseno';
import { imagenTipo } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Datos = { asistente: Asistente; evento: EventoResumen; ingresos: IngresoAsistente[] };

/** Ficha del asistente: su entrada con QR, datos, ingresos por puerta y acciones (ingreso manual, editar, borrar). */
export default function FichaAsistente() {
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { usuario, puede } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);
  const [trabajando, setTrabajando] = useState(false);

  const cargar = useCallback(async () => {
    const asistente = await obtenerAsistente(db, id);
    const evento = asistente ? await obtenerEvento(db, asistente.evento_id) : null;
    if (!asistente || !evento) return setDatos(null);
    setDatos({ asistente, evento, ingresos: await ingresosDeAsistente(db, id) });
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/asistentes'));
  if (datos === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Asistente" onAtras={volver} />}><Cargando filas={3} /></Pantalla>;
  if (!datos) return <Pantalla encabezado={<EncabezadoApp titulo="Asistente" onAtras={volver} />}><Aviso titulo="No encontramos a esta persona" mensaje="Puede que la hayan borrado." icono="person-remove-outline" accion="Volver" onAccion={volver} /></Pantalla>;
  const { asistente: a, evento: e, ingresos } = datos;
  const qr = contenidoQR(e.clave, e.codigo, a.codigo);

  async function puertaActual(): Promise<string> {
    const guardada = await leerAjuste(db, `puerta:${e.id}`);
    const lista = await listarPuertas(db, e.id);
    return [guardada, usuario?.puerta].find((p) => p && lista.some((x) => x.nombre === p)) ?? lista[0]?.nombre ?? 'Puerta principal';
  }

  async function ingresoManual() {
    setTrabajando(true);
    try {
      const puerta = await puertaActual();
      const r = await registrarIngresoManual(db, e, a, puerta, usuario?.usuario ?? 'puerta');
      await cargar();
      const p = PRESENTACION[r.resultado.estado];
      if (r.resultado.estado === 'valido' || r.resultado.estado === 'reingreso') return toast({ texto: `${p.titulo} por ${puerta}`, icono: 'enter' });
      const puedeAutorizar = puede('configurar') && (r.resultado.estado === 'repetido' || r.resultado.estado === 'limite_reingresos');
      if (!puedeAutorizar) return void avisar({ titulo: p.titulo, mensaje: r.detalle, tipo: 'error' });
      const ok = await confirmar({ titulo: p.titulo, mensaje: `${r.detalle}\n\n¿Lo dejas pasar igual? Quedará como reingreso autorizado por ti.`, icono: 'shield-checkmark-outline', textoAceptar: 'Autorizar reingreso' });
      if (ok) {
        await autorizarReingreso(db, e, a, puerta, usuario?.usuario ?? 'organizador');
        await cargar();
        toast({ texto: 'Reingreso autorizado', icono: 'shield-checkmark' });
      }
    } finally {
      setTrabajando(false);
    }
  }

  async function compartirEntrada() {
    const { d, tamano } = trazoQR(qr);
    try {
      await compartirPdf(htmlEntrada({ evento: e.nombre, fecha: e.fecha, lugar: e.lugar, nombre: a.nombre, tipo: nombreTipo(a.tipo), codigo: a.codigo, qrSvg: svgQR(d, tamano) }), `Entrada ${a.codigo}`);
    } catch (err) {
      void avisar({ titulo: 'No se pudo compartir', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    }
  }

  async function borrar() {
    const ok = await confirmar({ titulo: `¿Borrar a ${a.nombre}?`, mensaje: 'Se borran también sus ingresos y lecturas. Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
    if (!ok) return;
    await borrarAsistente(db, a.id);
    toast({ texto: 'Asistente borrado', icono: 'trash' });
    volver();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={a.nombre}
      subtitulo={`${nombreTipo(a.tipo)} · ${e.nombre}`}
      onAtras={volver}
      acciones={puede('editar_asistente') ? <BotonRedondo icono="create-outline" etiqueta="Editar datos" onPress={() => router.push(`/asistente-form?id=${a.id}`)} /> : undefined}
    />
  );

  const entrada = (
    <Hoja relleno={espacios.xl} curva className="items-center gap-m">
      <CodigoQR valor={qr} tamano={esTablet ? 240 : 210} etiqueta={`Código QR de la entrada ${a.codigo}`} />
      <Text className="font-extra text-[22px] tracking-[2px] text-acento">{a.codigo}</Text>
      <View className="flex-row flex-wrap justify-center gap-s">
        <Insignia texto={nombreTipo(a.tipo)} tono="marca" icono="ticket" />
        {a.primer_ingreso ? <Insignia texto={`Ingresó ${horaCorta(a.primer_ingreso)}`} tono="exito" icono="enter" /> : <Insignia texto="Todavía no ingresa" tono="neutro" icono="time" />}
        <Insignia texto={a.consentimiento ? 'Autoriza sus datos' : 'Sin consentimiento'} tono={a.consentimiento ? 'exito' : 'aviso'} icono="shield-checkmark" />
      </View>
      <BotonDegradado texto="Compartir entrada en PDF" icono="share-outline" variante="contorno" onPress={() => void compartirEntrada()} className="w-full" />
    </Hoja>
  );

  return (
    <Pantalla encabezado={encabezado}>
      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece className={esTablet ? 'flex-1' : undefined}>{entrada}</Aparece>
        <View className={esTablet ? 'flex-1 gap-l' : 'gap-l'}>
          <Aparece indice={1}>
            <Hoja relleno={espacios.l}>
              <View className="mb-s flex-row items-center gap-m">
                <Image source={imagenTipo(a.tipo)} style={{ width: 52, height: 52 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                <TituloSeccion titulo="Datos" subtitulo="Solo lo necesario para el ingreso" />
              </View>
              <FilaDato etiqueta="Empresa" valor={a.empresa ?? 'Sin empresa'} />
              <FilaDato etiqueta="Correo" valor={a.correo ?? 'Sin correo'} />
              <FilaDato etiqueta="Ingresos" valor={String(a.ingresos)} separador={false} />
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo="Ingresos" subtitulo={e.reingreso ? 'El evento permite reingresos' : 'El evento no permite reingresos'} />
              {ingresos.length === 0 ? (
                <Text className="py-s text-[13.5px] text-gris">Todavía no pasó por ninguna puerta.</Text>
              ) : (
                ingresos.map((i, n) => (
                  <View key={i.id}>
                    {n > 0 ? <Separador /> : null}
                    <FilaDato etiqueta={`${i.tipo === 'ingreso' ? 'Ingreso' : 'Reingreso'} · ${i.puerta}${i.origen === 'remoto' ? ' (otra puerta)' : ''}`} valor={`${fechaAmigable(i.fecha.slice(0, 10))} ${horaCorta(i.fecha)}`} separador={false} />
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
          <Aparece indice={3} style={{ gap: espacios.m }}>
            {puede('ingreso_manual') ? <BotonDegradado texto="Registrar ingreso manual" icono="enter-outline" onPress={() => void ingresoManual()} cargando={trabajando} /> : null}
            {puede('borrar_asistente') ? <BotonDegradado texto="Borrar asistente" icono="trash-outline" variante="peligro" onPress={() => void borrar()} /> : null}
          </Aparece>
        </View>
      </View>
    </Pantalla>
  );
}
