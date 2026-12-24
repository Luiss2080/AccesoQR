/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, bienvenida/, ilustraciones/, vacios/ y tipos/ (catálogo).
 */
import type { ImageSourcePropType } from 'react-native';

import type { TipoEntrada } from '../lib/tipos';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/informe-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    eventos: require('../../assets/images/vacios/vacio-eventos.png'),
    asistentes: require('../../assets/images/vacios/vacio-asistentes.png'),
    ingresos: require('../../assets/images/vacios/vacio-ingresos.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    alertas: require('../../assets/images/vacios/vacio-alertas.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
    informe: require('../../assets/images/vacios/vacio-informe.png'),
  },
  bienvenida: {
    importar: require('../../assets/images/bienvenida/bienvenida-importar.png'),
    escanear: require('../../assets/images/bienvenida/bienvenida-escanear.png'),
    informe: require('../../assets/images/bienvenida/bienvenida-informe.png'),
  },
  ilustraciones: {
    sincronizar: require('../../assets/images/ilustraciones/sincronizar.png'),
    alerta: require('../../assets/images/ilustraciones/alerta-repetido.png'),
    importar: require('../../assets/images/ilustraciones/importar-csv.png'),
    informe: require('../../assets/images/ilustraciones/informe.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    sinCamara: require('../../assets/images/ilustraciones/sin-camara.png'),
  },
} as const;

/** Catálogo de tipos de entrada: una ilustración por tipo. */
const TIPOS: Record<TipoEntrada, ImageSourcePropType> = {
  general: require('../../assets/images/tipos/general.png'),
  vip: require('../../assets/images/tipos/vip.png'),
  expositor: require('../../assets/images/tipos/expositor.png'),
  prensa: require('../../assets/images/tipos/prensa.png'),
  staff: require('../../assets/images/tipos/staff.png'),
  invitado: require('../../assets/images/tipos/invitado.png'),
};

export const imagenTipo = (tipo: string | null | undefined): ImageSourcePropType => TIPOS[(tipo ?? 'general') as TipoEntrada] ?? TIPOS.general;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
