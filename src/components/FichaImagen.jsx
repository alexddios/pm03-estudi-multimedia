// Tarjeta con una imagen y sus datos
import { Image, StyleSheet, Text, View } from 'react-native';
import { colores, radio } from '../constants/colores';

export default function FichaImagen({ imagen }) {
  // Megapíxeles = ancho × alto / 1 millón
  const megapixeles = (imagen.width * imagen.height) / 1000000;
  // "image/jpeg" → "JPEG"
  const tipo = imagen.mimeType ? imagen.mimeType.replace('image/', '').toUpperCase() : '—';

  return (
    <View style={styles.tarjeta}>
      <Image source={{ uri: imagen.uri }} style={styles.imagen} />
      <View style={styles.datos}>
        <Text style={styles.medidas}>{imagen.width} × {imagen.height}</Text>
        <Text style={styles.ficha}>{megapixeles.toFixed(1)} Mpx · {tipo}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flex: 1,
    borderRadius: radio.m,
    overflow: 'hidden',
    backgroundColor: colores.superficieSuave,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  imagen: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
    backgroundColor: colores.negro,
  },
  datos: { padding: 8, gap: 1 },
  medidas: { fontSize: 13, fontWeight: '700', color: colores.texto, textAlign: 'center' },
  ficha: { fontSize: 11, textAlign: 'center', color: colores.textoSuave },
});
