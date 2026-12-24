import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';

import { resumenPlan, type Plan } from '../../lib/importar';
import { nombreTipo } from '../../lib/tipos';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Chips, Hoja, Insignia, Separador, TituloSeccion, VerMas } from '../ui';

type Vista = 'cargar' | 'rechazadas';
const TANDA = 30;

/** Vista previa antes de importar: cuántas son nuevas, se actualizan o se rechazan, y por qué (HU-01). */
export function VistaPrevia({ plan }: { plan: Plan }) {
  const pal = usePaleta();
  const r = resumenPlan(plan);
  const [vista, setVista] = useState<Vista>(r.rechazadas && !r.nuevas && !r.actualiza ? 'rechazadas' : 'cargar');
  const [mostrar, setMostrar] = useState(TANDA);
  const cargar = plan.filas.filter((f) => f.accion !== 'igual');
  const lista = vista === 'cargar' ? cargar : plan.rechazadas;

  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="Vista previa" subtitulo="Revisa antes de guardar" />
      <View className="flex-row flex-wrap gap-s">
        <Insignia texto={`${r.nuevas} nuevas`} tono="exito" icono="person-add" />
        <Insignia texto={`${r.actualiza} se actualizan`} tono="marca" icono="refresh" />
        {r.iguales ? <Insignia texto={`${r.iguales} sin cambios`} tono="neutro" icono="checkmark" /> : null}
        <Insignia texto={`${r.rechazadas} rechazadas`} tono={r.rechazadas ? 'peligro' : 'neutro'} icono="close-circle" />
      </View>
      {plan.codigosGenerados ? <Text className="text-[13px] leading-[19px] text-gris">El archivo no trae columna «codigo»: se asignaron códigos nuevos a cada fila. Comparte las entradas desde la ficha de cada asistente.</Text> : null}
      <Chips<Vista>
        etiqueta="Qué filas ver"
        valor={vista}
        onCambiar={(v) => {
          setVista(v);
          setMostrar(TANDA);
        }}
        opciones={[
          { valor: 'cargar', texto: 'Se cargan', contador: cargar.length },
          { valor: 'rechazadas', texto: 'Rechazadas', contador: plan.rechazadas.length },
        ]}
      />
      {lista.length === 0 ? (
        <Text className="py-s text-[13.5px] text-gris">{vista === 'cargar' ? 'No hay filas nuevas ni cambios: la lista ya está al día.' : 'Ninguna fila rechazada.'}</Text>
      ) : (
        <View>
          {vista === 'cargar'
            ? cargar.slice(0, mostrar).map((f, i) => (
                <View key={`${f.codigo}-${f.fila}`}>
                  {i > 0 ? <Separador /> : null}
                  <View className="flex-row items-center gap-m py-[10px]">
                    <Ionicons name={f.accion === 'nueva' ? 'person-add-outline' : 'refresh-outline'} size={20} color={f.accion === 'nueva' ? pal.exito : pal.acento} />
                    <View className="flex-1">
                      <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                        {f.nombre}
                      </Text>
                      <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                        {f.codigo} · {nombreTipo(f.tipo)}
                        {f.empresa ? ` · ${f.empresa}` : ''}
                      </Text>
                    </View>
                    <Text className="text-[12px] text-gris">Fila {f.fila}</Text>
                  </View>
                </View>
              ))
            : plan.rechazadas.slice(0, mostrar).map((f, i) => (
                <View key={f.fila}>
                  {i > 0 ? <Separador /> : null}
                  <View className="flex-row items-start gap-m py-[10px]">
                    <Ionicons name="close-circle-outline" size={20} color={pal.peligro} />
                    <View className="flex-1">
                      <Text className="font-extra text-[14px] text-tinta">
                        Fila {f.fila}: {f.motivo}
                      </Text>
                      <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                        {f.texto || '(vacía)'}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
          <VerMas restan={lista.length - mostrar} tanda={TANDA} nombre={['fila', 'filas']} onPress={() => setMostrar(mostrar + TANDA)} />
        </View>
      )}
    </Hoja>
  );
}
