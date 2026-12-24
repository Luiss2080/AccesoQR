import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { listarEventos } from '../db/eventos';
import { avisosLeidos, listarReclamos } from '../db/organizacion';
import { generarAvisos, type AvisoApp } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

/** Avisos de la campana con su estado de leído. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { avisarAlertas } = usePreferencias();
  const [avisos, setAvisos] = useState<(AvisoApp & { leido: boolean })[] | null>(null);

  const cargar = useCallback(async () => {
    const [eventos, importaciones, reclamos, leidos] = await Promise.all([
      listarEventos(db),
      db.getAllAsync<{ id: number; evento: string; rechazadas: number; fecha: string }>('SELECT i.id, e.nombre AS evento, i.rechazadas, i.fecha FROM importaciones i JOIN eventos e ON e.id = i.evento_id ORDER BY i.fecha DESC LIMIT 5'),
      listarReclamos(db),
      avisosLeidos(db),
    ]);
    const lista = generarAvisos({ hoy: hoyISO(), eventos, importaciones, reclamos, avisarAlertas }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(lista);
    return lista;
  }, [db, avisarAlertas]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
