// Colores comunes de la app. Si cambias uno aquí, cambia en todas las pantallas.
export const colores = {
  fondo: '#f5f4fa',
  superficie: '#ffffff',
  superficieSuave: '#f0eef8',
  principal: '#4c3bcf',        // violeta, el color de la marca
  principalSuave: '#ebe8fb',
  texto: '#191632',
  textoSuave: '#5d5a78',
  textoTenue: '#918ead',
  borde: '#e4e1f0',
  peligro: '#b00020',
  peligroSuave: '#fdecea',
  exito: '#047857',
  exitoSuave: '#e3f6ee',
  sobreColor: '#ffffff',
  negro: '#0e0d17',
};

// Cada apartado tiene su color y su icono (nombres de Ionicons).
export const apartados = {
  imagenes: { titulo: 'Imágenes', color: '#d6336c', suave: '#fce8f0', icono: 'images' },
  audio: { titulo: 'Audio', color: '#e8590c', suave: '#fdefe5', icono: 'mic' },
  video: { titulo: 'Vídeo', color: '#1c7ed6', suave: '#e5f1fc', icono: 'film' },
  animacion: { titulo: 'Animación', color: '#0ca678', suave: '#e1f7ef', icono: 'sparkles' },
};

export const radio = { s: 8, m: 12, l: 18, pildora: 999 };

// Sombra suave para las tarjetas (iOS usa shadow*, Android usa elevation).
export const sombra = {
  shadowColor: '#1b1240',
  shadowOpacity: 0.08,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};
