import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { guardarServidor, leerServidor } from '../../db/sincronizacion';
import { validarUrl } from '../../lib/servidor';
import { BotonDegradado, Campo, HojaApp } from '../ui';

type Props = { visible: boolean; onCerrar: (guardado: boolean) => void };

/** Dirección y clave de acceso del servidor de la organización (la clave no se muestra al volver a abrir). */
export function FormServidor({ visible, onCerrar }: Props) {
  const db = useSQLiteContext();
  const [url, setUrl] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<{ url?: string; clave?: string }>({});
  const [habia, setHabia] = useState(false);

  useEffect(() => {
    if (!visible) return;
    void leerServidor(db).then((s) => {
      setUrl(s?.url ?? '');
      setClave('');
      setHabia(!!s);
      setErrores({});
    });
  }, [db, visible]);

  async function guardar() {
    const e = { url: validarUrl(url) ?? undefined, clave: !clave.trim() && !habia ? 'Escribe la clave de acceso' : clave.trim() && clave.trim().length < 16 ? 'La clave tiene al menos 16 caracteres' : undefined };
    setErrores(e);
    if (e.url || e.clave) return;
    const anterior = await leerServidor(db);
    await guardarServidor(db, { url, token: clave.trim() || anterior?.token || '' });
    onCerrar(true);
  }

  async function quitar() {
    await guardarServidor(db, null);
    onCerrar(true);
  }

  return (
    <HojaApp visible={visible} titulo="Servidor de la organización" subtitulo="Lo da quien instala el servidor de sincronización" onCerrar={() => onCerrar(false)}>
      <View className="gap-l pt-s">
        <Campo etiqueta="Dirección" icono="globe" placeholder="https://acceso.midominio.bo" value={url} onChangeText={setUrl} error={errores.url} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
        <Campo etiqueta="Clave de acceso" icono="key" secreto placeholder={habia ? 'Déjala vacía para no cambiarla' : 'Al menos 16 caracteres'} value={clave} onChangeText={setClave} error={errores.clave} autoCapitalize="none" autoCorrect={false} />
        <BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={() => void guardar()} />
        {habia ? <BotonDegradado texto="Quitar servidor" icono="trash-outline" variante="contorno" onPress={() => void quitar()} /> : null}
      </View>
    </HojaApp>
  );
}
