// Navegación de la app: cada archivo de src/app es una pantalla
import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { apartados, colores } from '../constants/colores';

// Vuelve a la pantalla anterior. Si no hay (p. ej. al recargar la web), va al inicio
function volver() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

// Botón "Inicio" de la barra, con la flecha
function BotonVolver() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Volver al inicio"
      onPress={volver}
      hitSlop={10}
      style={({ pressed }) => [styles.volver, pressed && styles.pulsado]}
    >
      <Ionicons name="chevron-back" size={22} color={colores.sobreColor} />
      <Text style={styles.textoVolver}>Inicio</Text>
    </Pressable>
  );
}

// Opciones de las pantallas de cada apartado: la barra se pinta con su color
function opcionesApartado(clave) {
  const apartado = apartados[clave];
  return {
    title: apartado.titulo,
    headerStyle: { backgroundColor: apartado.color },
    headerBackVisible: false, // quitamos la flecha automática para no tener dos
    headerLeft: () => <BotonVolver />,
  };
}

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      {/* Stack apila las pantallas y pone la barra de arriba */}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colores.principal },
          headerTintColor: colores.sobreColor,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colores.fondo },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Estudio Multimedia', headerShown: false }} />
        <Stack.Screen name="imagenes" options={opcionesApartado('imagenes')} />
        <Stack.Screen name="audio" options={opcionesApartado('audio')} />
        <Stack.Screen name="video" options={opcionesApartado('video')} />
        <Stack.Screen name="animacion" options={opcionesApartado('animacion')} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  volver: { flexDirection: 'row', alignItems: 'center', paddingRight: 12, marginLeft: -4 },
  textoVolver: { color: colores.sobreColor, fontSize: 16, fontWeight: '600' },
  pulsado: { opacity: 0.6 },
});
