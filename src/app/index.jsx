// Pantalla de inicio: una tarjeta para cada apartado
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { apartados, colores, radio, sombra } from '../constants/colores';

// Lo que se ve en cada tarjeta: a qué pantalla va y una frase de lo que hay dentro
const TARJETAS = [
  { clave: 'imagenes', ruta: '/imagenes', texto: 'Galería y cámara, recortar, rotar y convertir a JPEG, PNG y WebP' },
  { clave: 'audio', ruta: '/audio', texto: 'Graba notas de voz y escúchalas' },
  { clave: 'video', ruta: '/video', texto: 'Vídeo local, remoto y en streaming HLS' },
  { clave: 'animacion', ruta: '/animacion', texto: 'Entrada animada y bucle con Animated' },
];

export default function Inicio() {
  return (
    <View style={styles.pantalla}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.cabecera}>
        <View style={styles.cabeceraContenido}>
          <View style={styles.logo}>
            <Ionicons name="color-palette" size={22} color={colores.principal} />
          </View>
          <Text style={styles.titulo}>Estudio Multimedia</Text>
          <Text style={styles.subtitulo}>Imágenes, audio, vídeo y animaciones en una sola app.</Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.lista}>
        {/* "map" recorre la lista y pinta una tarjeta por apartado */}
        {TARJETAS.map((tarjeta) => {
          const apartado = apartados[tarjeta.clave];
          return (
            <Pressable
              key={tarjeta.clave}
              accessibilityRole="button"
              accessibilityLabel={apartado.titulo}
              // router.push abre la pantalla con ese nombre de archivo
              onPress={() => router.push(tarjeta.ruta)}
              style={({ pressed }) => [styles.tarjeta, pressed && styles.pulsado]}
            >
              <View style={[styles.icono, { backgroundColor: apartado.suave }]}>
                <Ionicons name={apartado.icono} size={26} color={apartado.color} />
              </View>
              <View style={styles.textos}>
                <Text style={styles.nombre}>{apartado.titulo}</Text>
                <Text style={styles.descripcion}>{tarjeta.texto}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colores.textoTenue} />
            </Pressable>
          );
        })}
        <Text style={styles.pie}>Práctica UT3 · Programación Multimedia y Dispositivos Móviles</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  cabecera: {
    backgroundColor: colores.principal,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  cabeceraContenido: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    gap: 6,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colores.sobreColor,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  titulo: { fontSize: 30, fontWeight: '800', color: colores.sobreColor },
  subtitulo: { fontSize: 16, lineHeight: 22, color: 'rgba(255,255,255,0.8)' },
  lista: { padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colores.superficie,
    borderRadius: radio.l,
    padding: 16,
    ...sombra,
  },
  pulsado: { opacity: 0.75, transform: [{ scale: 0.99 }] },
  icono: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  textos: { flex: 1, gap: 3 },
  nombre: { fontSize: 18, fontWeight: '800', color: colores.texto },
  descripcion: { fontSize: 14, lineHeight: 19, color: colores.textoSuave },
  pie: { textAlign: 'center', fontSize: 12, color: colores.textoTenue, marginTop: 8 },
});
