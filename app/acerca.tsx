import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Acordeon, Aparece, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { ESLOGAN, NOMBRE } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const SECCIONES = [
  {
    titulo: 'Términos de uso',
    texto:
      'AccesoQR controla el ingreso a ferias y congresos con códigos QR. Tú eres responsable de los datos de los inscritos que cargas y de contar con su permiso. La app se entrega tal cual, con licencia MIT, sin garantías: guarda respaldos antes y después de cada evento.',
  },
  {
    titulo: 'Privacidad',
    texto:
      'Todo se guarda solo en este teléfono, en una base de datos local. Si configuras un servidor para unir las puertas, solo viajan el código de la entrada, la puerta, la hora y el teléfono: nunca nombres ni correos. Sin publicidad ni seguimiento.',
  },
  {
    titulo: 'Datos de los asistentes',
    texto: 'Guarda solo lo necesario para el ingreso: código, nombre, tipo de entrada y, si lo traen, empresa y correo. El informe para auspiciadores solo lista a quienes dieron su consentimiento. Puedes borrar un asistente desde su ficha o todos desde Respaldo.',
  },
  {
    titulo: 'Contraseñas',
    texto: 'Las contraseñas se guardan cifradas con sal en el teléfono. Nadie, ni siquiera el organizador, puede verlas: solo cambiarlas.',
  },
];

/** Acerca de: versión, términos, privacidad y licencia. */
export default function Acerca() {
  const [abierta, setAbierta] = useState<number | null>(null);
  const version = Constants.expoConfig?.version ?? '';
  const encabezado = <EncabezadoApp titulo="Acerca de" subtitulo="Términos, privacidad y versión" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="items-center gap-s">
          {/* Image en web necesita medidas en style. */}
          <Image source={imagenes.logo} style={{ width: 84, height: 84, borderRadius: 22 }} accessibilityIgnoresInvertColors />
          <Text className="font-extra text-[22px] text-tinta">{NOMBRE}</Text>
          <Text className="text-[14px] text-gris">{ESLOGAN}</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-xs">
          <FilaDato etiqueta="Versión" valor={version} />
          <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
          <FilaDato etiqueta="Licencia" valor="MIT" />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Términos y privacidad" />
          {SECCIONES.map((s, i) => (
            <View key={s.titulo}>
              {i > 0 ? <View className="h-px bg-linea" /> : null}
              <Acordeon pregunta={s.titulo} respuesta={s.texto} abierto={abierta === i} onAlternar={() => setAbierta(abierta === i ? null : i)} />
            </View>
          ))}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
