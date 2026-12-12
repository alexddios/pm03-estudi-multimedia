// useState sirve para guardar datos que, al cambiar, vuelven a pintar la pantalla
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
// Librería de los apuntes para usar la galería y la cámara
import * as ImagePicker from 'expo-image-picker';
import Laboratorio from '../components/Laboratorio';
import FichaImagen from '../components/FichaImagen';
import Pantalla from '../components/ui/Pantalla';
import Tarjeta from '../components/ui/Tarjeta';
import Boton from '../components/ui/Boton';
import Aviso from '../components/ui/Aviso';
import { apartados, colores, radio } from '../constants/colores';

const COLOR = apartados.imagenes.color;

// Demo 1a · Elegir de la galería (CA b)
export default function Imagenes() {
  // [valor, función para cambiarlo] = useState(valor inicial)
  const [imagenes, setImagenes] = useState([]); // lista de imágenes elegidas
  const [mensaje, setMensaje] = useState('');   // aviso de permiso denegado

  // "async" y "await": la función espera a que el usuario responda
  async function elegirDeGaleria() {
    // 1. Pedir permiso
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      setMensaje('Permiso denegado: sin acceso a la galería.');
      return;
    }
    setMensaje('');
    // 2. Abrir la galería. Si algo falla, se salta al "catch"
    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsMultipleSelection: true, // permite elegir varias
        selectionLimit: 3,             // como máximo 3
      });
      // canceled es true si el usuario cierra la galería sin elegir
      if (!resultado.canceled) {
        setImagenes(resultado.assets); // { uri, width, height, mimeType }
      } else {
        setImagenes([]);
      }
    } catch (error) {
      Alert.alert('Error de galería', error.message);
    }
  }

  // Demo 1b · Hacer una foto y mostrarla (CA b, e)
  async function hacerFoto() {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      setMensaje('Permiso denegado: sin acceso a la cámara.');
      return;
    }
    setMensaje('');
    try {
      const resultado = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      if (!resultado.canceled) {
        // La cámara devuelve una foto: la metemos en una lista de 1 elemento
        setImagenes([resultado.assets[0]]);
      } else {
        setImagenes([]);
      }
    } catch (error) {
      Alert.alert('Error de cámara', error.message); // sin cámara...
    }
  }

  // Lo que se ve en pantalla. Pantalla ya permite desplazarse hacia abajo
  return (
    <Pantalla>
      <Tarjeta titulo="Elegir imágenes" ayuda="Hasta 3 de la galería, o una foto nueva" icono="images" color={COLOR}>
        <View style={styles.fila}>
          <Boton titulo="Galería" icono="albums-outline" color={COLOR} onPress={elegirDeGaleria} estilo={styles.flex} />
          <Boton titulo="Cámara" icono="camera-outline" tipo="secundario" color={COLOR} onPress={hacerFoto} estilo={styles.flex} />
        </View>

        {/* "condición && algo" pinta ese algo solo si la condición es verdad */}
        {mensaje !== '' && <Aviso texto={mensaje} />}

        {/* Si hay imágenes (?) se pintan sus fichas; si no (:) un hueco vacío */}
        {imagenes.length > 0 ? (
          <View style={styles.fila}>
            {/* "map" recorre la lista y pinta una tarjeta por imagen */}
            {imagenes.map((imagen) => (
              <FichaImagen key={imagen.uri} imagen={imagen} />
            ))}
          </View>
        ) : (
          <View style={styles.vacio}>
            <Ionicons name="image-outline" size={34} color={colores.textoTenue} />
            <Text style={styles.textoVacio}>Ninguna imagen seleccionada</Text>
          </View>
        )}
      </Tarjeta>

      {/* Se procesa la primera imagen; la key reinicia el laboratorio si cambia */}
      {imagenes.length > 0 && <Laboratorio key={imagenes[0].uri} original={imagenes[0]} />}
    </Pantalla>
  );
}

// Estilos: parecido a CSS
const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 10, width: '100%' },
  flex: { flex: 1 },
  vacio: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 28,
    borderRadius: radio.m,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colores.borde,
    backgroundColor: colores.superficieSuave,
  },
  textoVacio: { color: colores.textoSuave, fontSize: 14 },
});
