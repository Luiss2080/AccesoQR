import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { PorHora, PorPuerta, PorTipo } from '../src/components/informe/Graficas';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, ContadorMonto, EncabezadoApp, Hoja, Interruptor, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { eventoActivo, obtenerEvento, type EventoResumen } from '../src/db/eventos';
import { datosInforme } from '../src/db/informe';
import { compartirPdf, compartirTexto } from '../src/lib/archivos';
import { htmlInforme } from '../src/lib/documentos';
import { hoyISO } from '../src/lib/format';
import { asistentesConConsentimiento, informeCsv, type AsistenteInforme, type Informe } from '../src/lib/informe';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Informe de asistencia (HU-05): totales, por hora, por tipo y por puerta; PDF y CSV. Nombres solo con consentimiento (RP-05). */
export default function InformeAsistencia() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const param = Number(useLocalSearchParams<{ evento?: string }>().evento) || null;
  const { avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [datos, setDatos] = useState<{ informe: Informe; asistentes: AsistenteInforme[] } | null>(null);
  const [conNombres, setConNombres] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [generando, setGenerando] = useState<'pdf' | 'csv' | null>(null);

  const cargar = useCallback(async () => {
    const e = param ? await obtenerEvento(db, param) : await eventoActivo(db);
    setEvento(e);
    if (e) setDatos(await datosInforme(db, e.id));
  }, [db, param]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function exportar(formato: 'pdf' | 'csv') {
    if (!evento || !datos) return;
    setGenerando(formato);
    try {
      const nombres = conNombres ? asistentesConConsentimiento(datos.asistentes) : null;
      if (formato === 'pdf') await compartirPdf(htmlInforme(evento, datos.informe, datos.asistentes, conNombres, hoyISO()), `Informe ${evento.nombre}`);
      else await compartirTexto(`informe-${evento.codigo}.csv`, informeCsv(evento.nombre, datos.informe, nombres), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo generar el informe', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGenerando(null);
    }
  }

  const encabezado = <EncabezadoApp titulo="Informe de asistencia" subtitulo={evento?.nombre ?? 'Cuántos vinieron y cuándo'} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  if (evento === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  if (!evento || !datos) return <Pantalla encabezado={encabezado}><Aviso titulo="Sin evento para informar" mensaje="Crea un evento y registra ingresos para ver su informe." imagen={imagenes.vacios.informe} /></Pantalla>;
  const { informe } = datos;
  const autorizan = asistentesConConsentimiento(datos.asistentes).length;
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
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row justify-between gap-m">
            {[
              { n: informe.asistieron, t: 'ingresaron' },
              { n: informe.inscritos, t: 'inscritos' },
              { n: informe.reingresos, t: 'reingresos' },
            ].map((c) => (
              <View key={c.t} className="flex-1 items-center rounded-boton bg-marca-suave py-m">
                <ContadorMonto valor={c.n} className="font-extra text-[26px] text-acento" />
                <Text className="text-[12.5px] text-gris">{c.t}</Text>
              </View>
            ))}
          </View>
          <Text className="text-center font-extra text-[16px] text-tinta">Asistencia del {informe.tasa}%</Text>
        </Hoja>
      </Aparece>

      {informe.inscritos === 0 ? (
        <Aparece indice={1}>
          <Aviso titulo="Todavía no hay inscritos" mensaje="Importa la lista y escanea entradas: el informe se arma solo." imagen={imagenes.vacios.informe} accion="Importar inscritos" iconoAccion="cloud-upload" onAccion={() => router.push(`/importar-inscritos?evento=${evento.id}`)} />
        </Aparece>
      ) : (
        <>
          <Aparece indice={1}>
            <PorHora informe={informe} />
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
              <PorTipo informe={informe} />
            </Aparece>
            <Aparece indice={3} className={esTablet ? 'flex-1' : undefined}>
              <PorPuerta informe={informe} />
            </Aparece>
          </View>
        </>
      )}

      <Aparece indice={4}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Compartir" subtitulo="PDF para leer, CSV para la planilla" />
          <Interruptor
            icono="shield-checkmark"
            texto="Incluir la lista con nombres"
            detalle={`Solo de quienes ingresaron y autorizaron (${autorizan} de ${informe.asistieron}). El resto cuenta en los totales, sin nombre.`}
            valor={conNombres}
            onCambiar={setConNombres}
          />
          <BotonDegradado texto="Compartir PDF" icono="document-text-outline" onPress={() => void exportar('pdf')} cargando={generando === 'pdf'} />
          <BotonDegradado texto="Compartir CSV" icono="grid-outline" variante="contorno" onPress={() => void exportar('csv')} cargando={generando === 'csv'} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
