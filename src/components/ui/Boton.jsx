import { Pressable, StyleSheet, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colores, radio } from '../../constants/colores';

// Botón común de la app (sustituye a <Button>, que no se puede personalizar).
// tipo: 'principal' (relleno), 'secundario' (con borde) o 'suave' (fondo claro).
// color: el del apartado; si no se pasa, el violeta de la marca.
export default function Boton({
  titulo,
  onPress,
  tipo = 'principal',
  icono,
  color = colores.principal,
  deshabilitado = false,
  pequeno = false,
  estilo,
}) {
  let fondo = color;
  let texto = colores.sobreColor;
  let borde = 'transparent';
  if (tipo === 'secundario') {
    fondo = colores.superficie;
    texto = color;
    borde = color;
  } else if (tipo === 'suave') {
    fondo = colores.superficieSuave;
    texto = color;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        pequeno && styles.pequeno,
        { backgroundColor: fondo, borderColor: borde },
        pressed && styles.pulsado,
        deshabilitado && styles.deshabilitado,
        estilo,
      ]}
    >
      {icono && <Ionicons name={icono} size={pequeno ? 16 : 19} color={texto} />}
      {titulo ? <Text style={[styles.texto, pequeno && styles.textoPequeno, { color: texto }]}>{titulo}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: radio.pildora,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pequeno: { minHeight: 38, paddingHorizontal: 12, gap: 6 },
  texto: { fontSize: 16, fontWeight: '700' },
  textoPequeno: { fontSize: 14 },
  pulsado: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  deshabilitado: { opacity: 0.4 },
});
