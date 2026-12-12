import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colores, radio } from '../../constants/colores';

// Mensaje destacado: 'error' (rojo, por ejemplo un permiso denegado) o 'info' (violeta).
export default function Aviso({ texto, tipo = 'error', children }) {
  const error = tipo === 'error';
  return (
    <View style={[styles.aviso, { backgroundColor: error ? colores.peligroSuave : colores.principalSuave }]}>
      <Ionicons
        name={error ? 'alert-circle' : 'information-circle'}
        size={20}
        color={error ? colores.peligro : colores.principal}
      />
      <View style={styles.contenido}>
        <Text style={[styles.texto, { color: error ? colores.peligro : colores.principal }]}>{texto}</Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radio.m, alignItems: 'flex-start' },
  contenido: { flex: 1, gap: 10 },
  texto: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
});
