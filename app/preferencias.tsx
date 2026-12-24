import { router } from 'expo-router';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { usePreferencias } from '../src/ui/preferencias';
import type { TamanoTexto, Tema } from '../src/ui/tema';
import { espacios } from '../src/ui/tokens';

/** Preferencias del teléfono: tema, tamaño de letra, escáner (sonido, vibración, lectura continua), sincronización, avisos y animaciones. */
export default function Preferencias() {
  const p = usePreferencias();
  const { toast } = useDialogos();
  const encabezado = <EncabezadoApp titulo="Preferencias" subtitulo="Valen para este teléfono" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Apariencia" subtitulo="Cómo se ve la app en este teléfono" />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tema</Text>
            <Chips<Tema>
              etiqueta="Tema de la app"
              valor={p.tema}
              onCambiar={(v) => p.cambiar('tema', v)}
              opciones={[
                { valor: 'claro', texto: 'Claro', icono: 'sunny-outline' },
                { valor: 'oscuro', texto: 'Oscuro', icono: 'moon-outline' },
                { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait-outline' },
              ]}
            />
            <Text className="text-[13px] text-gris">«Sistema» usa el mismo tema que tu teléfono.</Text>
          </View>
          <Separador />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tamaño de la letra</Text>
            <Chips<TamanoTexto>
              etiqueta="Tamaño de la letra"
              valor={p.tamanoTexto}
              onCambiar={(v) => p.cambiar('tamanoTexto', v)}
              opciones={[
                { valor: 'normal', texto: 'Normal' },
                { valor: 'grande', texto: 'Grande' },
                { valor: 'muy_grande', texto: 'Muy grande' },
              ]}
            />
            <View className="rounded-campo bg-fondo p-m">
              <Text className="text-[15px] text-tinta">Así se ve el texto: Ana Rojas ingresó a las 10:42 por la Puerta Norte.</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Escáner" subtitulo="Cómo responde la puerta al leer un código" />
          <Interruptor icono="volume-high" texto="Sonido al leer" detalle="Un pitido para válido y otro para alerta" valor={p.sonido} onCambiar={(v) => p.cambiar('sonido', v)} />
          <Separador />
          <Interruptor icono="phone-portrait" texto="Vibrar al leer" detalle="Vibración corta si pasa, larga si hay alerta" valor={p.vibrar} onCambiar={(v) => p.cambiar('vibrar', v)} />
          <Separador />
          <Interruptor icono="infinite" texto="Lectura continua" detalle="Tras una entrada válida, vuelve a leer sola a los 2 segundos" valor={p.continuo} onCambiar={(v) => p.cambiar('continuo', v)} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Puertas y avisos" />
          <Interruptor icono="sync" texto="Sincronizar solo" detalle="Con servidor, reintenta cada minuto mientras la app está abierta" valor={p.sincronizarSolo} onCambiar={(v) => p.cambiar('sincronizarSolo', v)} />
          <Separador />
          <Interruptor icono="notifications" texto="Avisar alertas sin revisar" detalle="Entradas repetidas y códigos rechazados en la campana" valor={p.avisarAlertas} onCambiar={(v) => p.cambiar('avisarAlertas', v)} />
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Pantalla" />
          <Interruptor
            icono="sparkles"
            texto="Reducir animaciones"
            detalle="Sin movimientos al entrar, contar ni deslizar"
            valor={p.reducirMovimiento}
            onCambiar={(v) => p.cambiar('reducirMovimiento', v)}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={4}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Bienvenida" />
          <Interruptor
            icono="images"
            texto="Mostrar la bienvenida otra vez"
            detalle="Los 3 pasos aparecen al cerrar sesión"
            valor={!p.bienvenida}
            onCambiar={(v) => {
              p.cambiar('bienvenida', !v);
              if (v) toast({ texto: 'La verás al cerrar sesión', icono: 'images' });
            }}
          />
        </Hoja>
      </Aparece>
      <Text className="px-s text-center text-[12.5px] text-gris">El tamaño elegido se suma al que tengas en los ajustes del teléfono.</Text>
    </Pantalla>
  );
}
