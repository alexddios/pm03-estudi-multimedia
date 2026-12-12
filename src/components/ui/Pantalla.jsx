import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Contenedor de todas las pantallas: se puede desplazar, deja margen
// y no crece más de 640 px en la web o en tablet.
export default function Pantalla({ children }) {
  return (
    <SafeAreaView style={styles.zona} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.contenido}>{children}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  zona: { flex: 1 },
  contenido: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
});
