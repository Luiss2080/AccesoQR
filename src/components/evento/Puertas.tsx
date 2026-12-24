import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { agregarPuerta, borrarPuerta, renombrarPuerta, type Puerta } from '../../db/eventos';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Hoja, HojaApp, OpcionHoja, Separador, TituloSeccion, useDialogos } from '../ui';

type Props = { eventoId: number; puertas: Puerta[]; editable: boolean; onCambio: () => void };

/** Puertas del evento: agregar, renombrar (también en los ingresos ya guardados) y borrar las que no se usaron. */
export function Puertas({ eventoId, puertas, editable, onCambio }: Props) {
  const db = useSQLiteContext();
  const { opciones, confirmar, avisar, toast } = useDialogos();
  const [editando, setEditando] = useState<Puerta | 'nueva' | null>(null);
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState<string | null>(null);

  function abrir(p: Puerta | 'nueva') {
    setEditando(p);
    setNombre(p === 'nueva' ? '' : p.nombre);
    setError(null);
  }

  async function guardar() {
    const n = nombre.trim();
    if (n.length < 2) return setError('Escribe un nombre de al menos 2 letras');
    try {
      if (editando === 'nueva') await agregarPuerta(db, eventoId, n);
      else if (editando) await renombrarPuerta(db, editando.id, n);
      setEditando(null);
      onCambio();
      toast({ texto: 'Puerta guardada', icono: 'checkmark-circle' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar');
    }
  }

  async function borrar(p: Puerta) {
    if (!(await confirmar({ titulo: `¿Borrar ${p.nombre}?`, mensaje: 'Los porteros que la tengan elegida tendrán que elegir otra.', textoAceptar: 'Borrar', peligro: true }))) return;
    try {
      await borrarPuerta(db, p.id);
      onCambio();
    } catch (e) {
      void avisar({ titulo: 'No se puede borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'aviso' });
    }
  }

  function menu(p: Puerta) {
    opciones(p.nombre, [
      { icono: 'create', texto: 'Cambiar nombre', onPress: () => abrir(p) },
      { icono: 'trash', texto: 'Borrar puerta', peligro: true, onPress: () => void borrar(p) },
    ]);
  }

  return (
    <Hoja relleno={espacios.l}>
      <TituloSeccion titulo="Puertas" subtitulo={`${puertas.length} ${puertas.length === 1 ? 'puerta' : 'puertas'} · ingresos por cada una`} accion={editable ? 'Agregar' : undefined} onAccion={() => abrir('nueva')} />
      {puertas.map((p, i) => (
        <View key={p.id}>
          {i > 0 ? <Separador /> : null}
          <OpcionHoja icono="enter" texto={p.nombre} detalle={`${p.ingresos} ${p.ingresos === 1 ? 'ingreso' : 'ingresos'}`} onPress={editable ? () => menu(p) : undefined} derecha={editable ? undefined : <Text className="font-extra text-[15px] text-tinta">{p.ingresos}</Text>} />
        </View>
      ))}
      <HojaApp visible={editando !== null} titulo={editando === 'nueva' ? 'Nueva puerta' : 'Cambiar nombre'} subtitulo={editando === 'nueva' ? 'Por ejemplo «Acceso VIP» o «Puerta Este»' : 'Los ingresos ya guardados se actualizan'} onCerrar={() => setEditando(null)}>
        <View className="gap-l pt-s">
          <Campo etiqueta="Nombre de la puerta" icono="enter" value={nombre} onChangeText={(t) => { setNombre(t); setError(null); }} error={error} maxLength={40} autoFocus onSubmitEditing={() => void guardar()} />
          <BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={() => void guardar()} />
        </View>
      </HojaApp>
    </Hoja>
  );
}
