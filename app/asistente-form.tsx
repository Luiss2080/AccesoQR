import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { actualizarAsistente, codigosDelEvento, crearAsistente, MENSAJE_CODIGO_REPETIDO, obtenerAsistente } from '../src/db/asistentes';
import { eventoActivo, type EventoResumen } from '../src/db/eventos';
import { normalizarCodigo, siguienteCodigo, validarCodigoAsistente } from '../src/lib/qr';
import { NOMBRE_TIPO, TIPOS, type TipoEntrada as Tipo } from '../src/lib/tipos';
import { correoValido } from '../src/lib/validacion';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'codigo' | 'correo', string>>;

/** Alta o edición de un asistente a mano (para quien se inscribe en la puerta o corregir un dato). */
export default function FormAsistente() {
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id?: string }>().id) || null;
  const { toast, avisar } = useDialogos();
  const [evento, setEvento] = useState<EventoResumen | null | undefined>(undefined);
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [tipo, setTipo] = useState<Tipo>('general');
  const [empresa, setEmpresa] = useState('');
  const [correo, setCorreo] = useState('');
  const [consentimiento, setConsentimiento] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      if (id) {
        const a = await obtenerAsistente(db, id);
        if (a) {
          setNombre(a.nombre);
          setCodigo(a.codigo);
          setTipo(a.tipo as Tipo);
          setEmpresa(a.empresa ?? '');
          setCorreo(a.correo ?? '');
          setConsentimiento(!!a.consentimiento);
        }
      }
      const e = await eventoActivo(db);
      setEvento(e);
      if (!id && e) setCodigo(siguienteCodigo(await codigosDelEvento(db, e.id), 'A'));
    })();
  }, [db, id]);

  function validar(): Errores {
    const e: Errores = {};
    if (!nombre.trim()) e.nombre = 'Escribe el nombre';
    else if (nombre.trim().length > 80) e.nombre = 'Máximo 80 caracteres';
    if (!id) {
      const c = validarCodigoAsistente(codigo);
      if (c) e.codigo = c;
    }
    if (correo.trim() && !correoValido(correo.trim())) e.correo = 'Ese correo no parece válido';
    return e;
  }

  async function guardar() {
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length || !evento) return;
    setGuardando(true);
    const datos = { nombre: nombre.trim(), tipo, empresa: empresa.trim() || null, correo: correo.trim() || null, consentimiento };
    try {
      if (id) await actualizarAsistente(db, id, datos);
      else await crearAsistente(db, evento.id, { ...datos, codigo: normalizarCodigo(codigo) });
      toast({ texto: id ? 'Datos guardados' : 'Asistente agregado', icono: 'checkmark-circle' });
      if (router.canGoBack()) router.back();
      else router.replace('/asistentes');
    } catch (err) {
      const m = err instanceof Error ? err.message : '';
      if (m === MENSAJE_CODIGO_REPETIDO) setErrores({ codigo: m });
      else void avisar({ titulo: 'No se pudo guardar', mensaje: m || undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo={id ? 'Editar asistente' : 'Nuevo asistente'} subtitulo={evento?.nombre} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/asistentes'))} />;
  if (evento === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-l">
          <TituloSeccion titulo="Datos de la persona" subtitulo="Solo lo necesario para dejarla entrar" />
          <Campo etiqueta="Nombre completo" icono="person" placeholder="Ej.: Carla Méndez Rojas" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" maxLength={80} />
          <Campo
            etiqueta="Código de la entrada"
            icono="qr-code"
            value={codigo}
            onChangeText={(t) => setCodigo(t.toUpperCase())}
            error={errores.codigo}
            editable={!id}
            autoCapitalize="characters"
            ayuda={id ? 'El código no cambia: es el que lleva el QR que ya tiene la persona.' : 'Se sugiere el siguiente libre. Letras, números y guiones.'}
          />
          <View className="gap-s">
            <Text className="font-negrita text-[14px] text-tinta">Tipo de entrada</Text>
            <Chips<Tipo> etiqueta="Tipo de entrada" valor={tipo} onCambiar={setTipo} opciones={TIPOS.map((t) => ({ valor: t, texto: NOMBRE_TIPO[t] }))} />
          </View>
          <Campo etiqueta="Empresa (opcional)" icono="business" placeholder="Ej.: Distribuidora del Valle" value={empresa} onChangeText={setEmpresa} maxLength={80} />
          <Campo etiqueta="Correo (opcional)" icono="mail" placeholder="nombre@correo.com" value={correo} onChangeText={setCorreo} error={errores.correo} keyboardType="email-address" autoCapitalize="none" />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <Interruptor icono="shield-checkmark" texto="Autoriza usar su nombre en el informe" detalle="Sin este permiso, en el informe solo cuenta como número." valor={consentimiento} onCambiar={setConsentimiento} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <BotonDegradado texto={id ? 'Guardar cambios' : 'Agregar asistente'} icono="checkmark-circle-outline" onPress={() => void guardar()} cargando={guardando} />
      </Aparece>
    </Pantalla>
  );
}
