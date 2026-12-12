import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colores, radio, sombra } from '../../constants/colores';

// Bloque blanco con título, icono y una línea de ayuda opcional.
// Cada pantalla se monta con varias tarjetas, una por cosa que se puede hacer.
export default function Tarjeta({ titulo, ayuda, icono, color = colores.principal, children, estilo }) {
  return (
    <View style={[styles.tarjeta, estilo]}>
      {titulo && (
        <View style={styles.cabecera}>
          {icono && (
            <View style={[styles.icono, { backgroundColor: color }]}>
              <Ionicons name={icono} size={16} color={colores.sobreColor} />
            </View>
          )}
          <View style={styles.textos}>
            <Text style={styles.titulo}>{titulo}</Text>
            {ayuda && <Text style={styles.ayuda}>{ayuda}</Text>}
          </View>
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: radio.l,
    padding: 16,
    gap: 14,
    ...sombra,
  },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icono: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  textos: { flex: 1, gap: 1 },
  titulo: { fontSize: 17, fontWeight: '800', color: colores.texto },
  ayuda: { fontSize: 13, color: colores.textoSuave },
});
