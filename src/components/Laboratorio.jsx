// useState sirve para guardar datos que, al cambiar, vuelven a pintar la pantalla
import { useState,useRef,useEffect } from 'react';
import { Alert, Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
// Librerías de los apuntes: una modifica imágenes y la otra lee archivos
import { FlipType, ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import { apartados, colores, radio } from '../constants/colores';
import Tarjeta from './ui/Tarjeta';
import Boton from './ui/Boton';

const COLOR = apartados.imagenes.color;

// Demo 2a: devuelve lo que ocupa un archivo en KB (null si no existe)
async function tamanoEnKB(uri) {
  // En la web no funciona File de expo-file-system: se lee la imagen con fetch
  if (Platform.OS === 'web') {
    const respuesta = await fetch(uri);
    const datos = await respuesta.blob();
    return Math.round(datos.size / 1024);
  }
  const archivo = new File(uri);
  // condición ? valor si es verdad : valor si es mentira
  return archivo.exists ? Math.round(archivo.size / 1024) : null;
}

// "original" es la imagen que nos pasa imagenes.jsx: { uri, width, height }
export default function Laboratorio({ original }) {
  const [resultado, setResultado] = useState(null); // última imagen procesada
  const [tabla, setTabla] = useState([]);           // lista del microejercicio 2
  const [procesando, setProcesando] = useState(false); // true = botones desactivados
  const aparicion = useRef(new Animated.Value(0)).current
  const escala = aparicion.interpolate({inputRange: [0,1],outputRange:[0.5,1]});
  // Los 4 pasos de los apuntes siempre son:
  // 1. manipulate(uri)   2. transformar   3. renderAsync()   4. saveAsync()
  // Las funciones son "async" porque tardan: "await" espera a que terminen.

  useEffect(() => {
    if (!resultado) {
      return;                 // todavía no hay nada que mostrar
    }
    aparicion.setValue(0);  // volver al principio
    const fundido = Animated.timing(aparicion, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    });
    // finished es true si llega al final y false si alguien la para
    fundido.start(({ finished }) =>
      console.log(finished ? 'Imagen procesada: aparición finalizada' : 'Imagen procesada: aparición interrumpida')
    );
    // Limpieza: si llega otra imagen o se cierra la pantalla, se para la animación
    return () => fundido.stop();
  }, [aparicion, resultado]);

  // Demo 2a · Redimensionar y convertir (CA c, d)
  async function procesar(formato) {
    setProcesando(true);
    try {
      const context = ImageManipulator.manipulate(original.uri);
      context.resize({ width: 800 }); // la altura se calcula sola
      const imagen = await context.renderAsync();
      const guardada = await imagen.saveAsync({ format: formato, compress: 0.6 });
      // "...guardada" copia sus datos (uri, width, height) y añadimos dos más
      setResultado({ ...guardada, kb: await tamanoEnKB(guardada.uri), format: formato });
    } catch (error) {
      Alert.alert('No se ha podido procesar', error.message);
    }
    setProcesando(false);
  }

  // Demo 2b · Recortar un cuadrado centrado (CA d)
  async function recortarCuadrado() {
    setProcesando(true);
    try {
      // El lado del cuadrado es la medida más pequeña de la imagen
      const lado = Math.min(original.width, original.height);
      const context = ImageManipulator.manipulate(original.uri);
      context.crop({
        originX: (original.width - lado) / 2,  // dónde empieza en horizontal
        originY: (original.height - lado) / 2, // dónde empieza en vertical
        width: lado,
        height: lado,
      });
      const imagen = await context.renderAsync();
      const guardada = await imagen.saveAsync({ format: SaveFormat.PNG });
      setResultado({ ...guardada, kb: await tamanoEnKB(guardada.uri), format: SaveFormat.PNG });
    } catch (error) {
      Alert.alert('No se ha podido recortar', error.message);
    }
    setProcesando(false);
  }

  // Ampliación · Rotar 90° o hacer espejo
  async function girar(tipo) {
    setProcesando(true);
    try {
      // Si ya hay un resultado seguimos sobre él; si no, usamos la original
      let uri = original.uri;
      if (resultado !== null) {
        uri = resultado.uri;
      }

      const context = ImageManipulator.manipulate(uri);
      if (tipo === 'rotar') {
        context.rotate(90);
      } else {
        context.flip(FlipType.Horizontal);
      }
      const imagen = await context.renderAsync();
      const guardada = await imagen.saveAsync({ format: SaveFormat.JPEG, compress: 0.9 });
      setResultado({ ...guardada, kb: await tamanoEnKB(guardada.uri), format: SaveFormat.JPEG });
    } catch (error) {
      Alert.alert('No se ha podido girar', error.message);
    }
    setProcesando(false);
  }

  // Sirve para el microejercicio 2: crea UNA fila de la tabla
  async function crearFila(ancho, formato, calidad) {
    const context = ImageManipulator.manipulate(original.uri);
    context.resize({ width: ancho });
    const imagen = await context.renderAsync();
    const guardada = await imagen.saveAsync({ format: formato, compress: calidad });
    return {
      ...guardada,
      kb: await tamanoEnKB(guardada.uri),
      format: formato,
      compress: calidad,
    };
  }

  // Microejercicio 2 · 3 tamaños, y cada uno en 3 formatos (9 filas)
  async function laboratorioDeFormatos() {
    setProcesando(true);
    try {
      const anchos = [1600, 800, 400];
      const filas = []; // lista vacía que vamos llenando con push

      // El bucle se repite una vez por cada ancho
      for (const ancho of anchos) {
        filas.push(await crearFila(ancho, SaveFormat.JPEG, 0.8));
        filas.push(await crearFila(ancho, SaveFormat.JPEG, 0.4));
        filas.push(await crearFila(ancho, SaveFormat.WEBP, 0.6));
      }
      setTabla(filas);
    } catch (error) {
      Alert.alert('No se ha podido procesar', error.message);
    }
    setProcesando(false);
  }

  // Cada herramienta del laboratorio: texto, icono y qué hace al pulsarla
  const herramientas = [
    { titulo: 'JPEG 800 px', icono: 'image-outline', accion: () => procesar(SaveFormat.JPEG) },
    { titulo: 'WebP 800 px', icono: 'image-outline', accion: () => procesar(SaveFormat.WEBP) },
    { titulo: 'PNG 800 px', icono: 'image-outline', accion: () => procesar(SaveFormat.PNG) },
    { titulo: 'Recortar cuadrado', icono: 'crop', accion: recortarCuadrado },
    { titulo: 'Rotar 90°', icono: 'refresh', accion: () => girar('rotar') },
    { titulo: 'Espejo', icono: 'swap-horizontal', accion: () => girar('espejo') },
  ];

  // Para resaltar en la tabla la versión que menos ocupa
  const menorKB = tabla.length > 0 ? Math.min(...tabla.map((fila) => fila.kb ?? Infinity)) : null;

  // Lo que se ve en pantalla
  return (
    <View style={styles.laboratorio}>
      <Tarjeta titulo="Procesar y convertir" ayuda="Se aplica a la primera imagen" icono="color-wand" color={COLOR}>
        {/* "() => procesar(...)" significa: ejecútalo solo al pulsar el botón */}
        <View style={styles.rejilla}>
          {herramientas.map((h) => (
            <Boton
              key={h.titulo}
              titulo={h.titulo}
              icono={h.icono}
              tipo="suave"
              color={COLOR}
              pequeno
              deshabilitado={procesando}
              onPress={h.accion}
              estilo={styles.herramienta}
            />
          ))}
        </View>

        {/* "condición && algo" pinta ese algo solo si la condición es verdad */}
        {procesando && (
          <View style={styles.procesando}>
            <Ionicons name="hourglass-outline" size={16} color={colores.textoSuave} />
            <Text style={styles.texto}>Procesando…</Text>
          </View>
        )}

        {resultado && (
          <Animated.View style={[styles.resultado, { opacity: aparicion, transform: [{ scale: escala }] }]}>
            <Image source={{ uri: resultado.uri }} style={styles.imagen} />
            <View style={styles.datos}>
              <Text style={styles.etiqueta}>{String(resultado.format).toUpperCase()}</Text>
              <Text style={styles.texto}>{resultado.width} × {resultado.height} px</Text>
              <Text style={styles.peso}>{resultado.kb} KB</Text>
            </View>
          </Animated.View>
        )}
      </Tarjeta>

      <Tarjeta
        titulo="Laboratorio de formatos"
        ayuda="3 tamaños × 3 calidades: compara lo que ocupa cada versión"
        icono="analytics"
        color={COLOR}
      >
        <Boton
          titulo="Generar la tabla"
          icono="play"
          color={COLOR}
          deshabilitado={procesando}
          onPress={laboratorioDeFormatos}
        />

        {tabla.length > 0 && (
          <View style={styles.tabla}>
            <View style={[styles.filaTabla, styles.cabeceraTabla]}>
              <Text style={[styles.celda, styles.celdaCabecera]}>Formato</Text>
              <Text style={[styles.celda, styles.celdaCabecera]}>Calidad</Text>
              <Text style={[styles.celda, styles.celdaAncha, styles.celdaCabecera]}>Medidas</Text>
              <Text style={[styles.celda, styles.celdaDerecha, styles.celdaCabecera]}>Peso</Text>
            </View>
            {/* "map" recorre la lista y pinta una fila por cada versión */}
            {tabla.map((fila, i) => (
              <View key={fila.uri} style={[styles.filaTabla, i % 2 === 1 && styles.filaPar]}>
                <Text style={styles.celda}>{String(fila.format).toUpperCase()}</Text>
                <Text style={styles.celda}>{fila.compress}</Text>
                <Text style={[styles.celda, styles.celdaAncha]}>{fila.width} × {fila.height}</Text>
                <Text style={[styles.celda, styles.celdaDerecha, fila.kb === menorKB && styles.mejor]}>
                  {fila.kb} KB
                </Text>
              </View>
            ))}
          </View>
        )}
      </Tarjeta>
    </View>
  );
}

// Estilos: parecido a CSS
const styles = StyleSheet.create({
  laboratorio: { width: '100%', gap: 16 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  herramienta: { flexGrow: 1, flexBasis: '45%' },
  procesando: { flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center' },
  resultado: {
    borderRadius: radio.m,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colores.borde,
  },
  imagen: {
    width: '100%',
    height: 260,
    resizeMode: 'contain',
    backgroundColor: colores.negro,
  },
  datos: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: colores.superficieSuave,
  },
  etiqueta: {
    fontSize: 12,
    fontWeight: '800',
    color: colores.sobreColor,
    backgroundColor: COLOR,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  texto: { flex: 1, color: colores.textoSuave },
  peso: { fontSize: 15, fontWeight: '800', color: colores.texto },
  tabla: { borderRadius: radio.m, overflow: 'hidden', borderWidth: 1, borderColor: colores.borde },
  filaTabla: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 10 },
  filaPar: { backgroundColor: colores.superficieSuave },
  cabeceraTabla: { backgroundColor: colores.texto },
  celda: { flex: 1, fontSize: 13, color: colores.texto, fontVariant: ['tabular-nums'] },
  celdaAncha: { flex: 1.6 },
  celdaDerecha: { textAlign: 'right' },
  celdaCabecera: { color: colores.sobreColor, fontWeight: '700', fontSize: 12 },
  mejor: { color: colores.exito, fontWeight: '800' },
});
