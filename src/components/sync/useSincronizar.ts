import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';

import { dispositivo } from '../../db/dispositivo';
import type { Evento } from '../../db/eventos';
import { aplicarRemotos, guardarCursor, ingresosDelEvento, leerCursor, leerServidor, marcarEnviados } from '../../db/sincronizacion';
import { sincronizarConServidor } from '../../lib/servidor';
import { esperaReintento } from '../../lib/sincronizar';

export type Resultado = { enviados: number; recibidos: number; conflictos: number; sinInscrito: number };
export type EstadoEnvio = { trabajando: boolean; error: string | null; fallos: number; ultimo: Resultado | null; proximo: number | null };

/**
 * Sincroniza con el servidor de la organización (HU-03). Si falla, reintenta con espera creciente;
 * con `automatico` vuelve a sincronizar cada minuto mientras la pantalla está abierta.
 */
export function useSincronizar(evento: Evento | null, automatico: boolean, alTerminar: () => void) {
  const db = useSQLiteContext();
  const [estado, setEstado] = useState<EstadoEnvio>({ trabajando: false, error: null, fallos: 0, ultimo: null, proximo: null });
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallos = useRef(0);
  const propia = useRef<(() => Promise<Resultado | null>) | null>(null);

  const sincronizar = useCallback(async (): Promise<Resultado | null> => {
    if (!evento) return null;
    const servidor = await leerServidor(db);
    if (!servidor) {
      setEstado((s) => ({ ...s, error: 'Configura el servidor de la organización para sincronizar por internet.' }));
      return null;
    }
    if (reloj.current) clearTimeout(reloj.current);
    setEstado((s) => ({ ...s, trabajando: true, error: null, proximo: null }));
    try {
      const propios = await ingresosDelEvento(db, evento.id, true);
      const r = await sincronizarConServidor(servidor, { evento: evento.codigo, dispositivo: await dispositivo(db), desde: await leerCursor(db, evento.id), ingresos: propios });
      const { fusion, sinInscrito } = await aplicarRemotos(db, evento, r.ingresos);
      const enviados = await marcarEnviados(db, evento.id);
      await guardarCursor(db, evento.id, r.cursor);
      const res = { enviados, recibidos: fusion.nuevos.length, conflictos: fusion.conflictos.length, sinInscrito };
      fallos.current = 0;
      setEstado({ trabajando: false, error: null, fallos: 0, ultimo: res, proximo: automatico ? Date.now() + 60_000 : null });
      alTerminar();
      return res;
    } catch (e) {
      fallos.current += 1;
      const espera = esperaReintento(fallos.current);
      setEstado({ trabajando: false, error: e instanceof Error ? e.message : 'No se pudo sincronizar', fallos: fallos.current, ultimo: null, proximo: Date.now() + espera });
      reloj.current = setTimeout(() => void propia.current?.(), espera);
      return null;
    }
  }, [db, evento, automatico, alTerminar]);

  useEffect(() => {
    propia.current = sincronizar;
  }, [sincronizar]);

  // Sincronización automática cada minuto (si el usuario la activó).
  useEffect(() => {
    if (!automatico || !evento) return;
    const t = setInterval(() => void sincronizar(), 60_000);
    return () => clearInterval(t);
  }, [automatico, evento, sincronizar]);

  useEffect(() => () => {
    if (reloj.current) clearTimeout(reloj.current);
  }, []);

  return { estado, sincronizar };
}
