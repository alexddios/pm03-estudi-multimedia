// useEffect ejecuta código solo cuando aparece el componente
import {useEffect, useRef, useState} from 'react';
import { Alert, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
// Librería de los apuntes para grabar y reproducir audio
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { apartados, colores, radio } from '../constants/colores';
import Tarjeta from './ui/Tarjeta';
import Boton from './ui/Boton';
import Aviso from './ui/Aviso';

const COLOR = apartados.audio.color;

// 65300 ms → "1:05"
function minutos(segundos) {
  const s = Math.floor(segundos);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export default function DemoAudio() {
  // Demo 3a: la grabadora y su estado (isRecording, durationMillis)
  const grabadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const estadoGrabadora = useAudioRecorderState(grabadora);
  const escala = useRef(new Animated.Value(1)).current;


  const [uriGrabacion, setUriGrabacion] = useState(null); // dónde está el audio
  // Microejercicio 3
  const [listaNotas,setListaNotas] = useState([]);          // notas grabadas: { uri, duracion }
  const [uriNotaPuesta,setUriNotaPuesta] = useState(null);  // nota cargada en el reproductor
  const [sinPermiso,setSinPermiso] = useState(true);        // true hasta tener permiso

  // Demo 3b: el reproductor de esa grabación y su estado
  const reproductor = useAudioPlayer(uriGrabacion);
  const estado = useAudioPlayerStatus(reproductor);

  // Al aparecer el componente: pedir permiso y preparar el audio
  useEffect(() => {
    async function pedirPermiso() {
      const permiso = await requestRecordingPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert('Sin micrófono no se puede grabar');
        setSinPermiso(true);
        return;
      }
      setSinPermiso(false);
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    }
    pedirPermiso();
  }, []); // [] = solo una vez

  // Demo 3a · Grabar (CA b, e)
  async function iniciar() {
    try {
      await grabadora.prepareToRecordAsync(); // 1. preparar
      grabadora.record();                     // 2. grabar
    } catch (error) {
      Alert.alert('No se puede grabar', error.message);
    }
  }

  async function detener() {
    try {
      // La duración se lee antes de parar, para no perder el contador
      const duracion = estadoGrabadora.durationMillis;
      await grabadora.stop();          // 3. parar
      setUriGrabacion(grabadora.uri);  // 4. guardar dónde ha quedado
      setUriNotaPuesta(grabadora.uri); // la grabación nueva queda como nota puesta
      // "...listaNotas" copia las notas anteriores y añade la nueva al final
      setListaNotas([...listaNotas,{uri: grabadora.uri,duracion: duracion}]);
    } catch (error) {
      Alert.alert('No se puede detener', error.message);
    }
  }

  // Demo 3b · Reproducir (CA e, g)
  function reproducir() {
    // Si ya había llegado al final, volver al principio (no lo hace solo)
    if (estado.didJustFinish || estado.currentTime >= estado.duration) {
      reproductor.seekTo(0);
    }
    reproductor.play();
  }

  // Microejercicio 3 · Reproducir o pausar una nota de la lista
  function reproducirNota(nota) {
    // Caso 1: es la nota puesta Y está sonando
    if (nota.uri === uriNotaPuesta && estado.playing) {
      reproductor.pause();
      return;
    }

    // Caso 2: es la nota puesta (si llegas aquí, está parada)
    if (nota.uri === uriNotaPuesta) {
      reproducir();
      return;
    }

    // Caso 3: es otra nota
    reproductor.replace(nota.uri);
    reproducir();
    setUriNotaPuesta(nota.uri);
  }
  useEffect(() => {
    if (!estadoGrabadora.isRecording){
      return;
    }
    const bucle = Animated.loop(
        Animated.sequence([
          Animated.timing(escala, { toValue: 1.15, duration: 1200, useNativeDriver: true }),
          Animated.timing(escala, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
    );
    bucle.start(()=> console.log("La grabación ha terminado"));
    return () => bucle.stop(); // limpieza al desmontar
  }, [escala,estadoGrabadora.isRecording]);

  const grabando = estadoGrabadora.isRecording;

  return (
    <View style={styles.audio}>
      <Tarjeta titulo="Grabar" ayuda="Pulsa el micrófono para empezar y el cuadrado para parar" icono="mic" color={COLOR}>
        <View style={styles.zonaGrabar}>
          {/* El círculo de detrás late mientras se graba (F5) */}
          {grabando && <Animated.View style={[styles.latido, { transform: [{ scale: escala }] }]} />}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={grabando ? 'Detener' : 'Grabar'}
            disabled={sinPermiso}
            onPress={grabando ? detener : iniciar}
            style={({ pressed }) => [
              styles.botonGrabar,
              grabando && styles.botonGrabando,
              sinPermiso && styles.desactivado,
              pressed && styles.pulsado,
            ]}
          >
            <Ionicons name={grabando ? 'stop' : 'mic'} size={34} color={colores.sobreColor} />
          </Pressable>
        </View>
        {/* Contador: solo se ve mientras se graba */}
        <Text style={[styles.contador, grabando && { color: COLOR }]}>
          {grabando ? 'Grabando… ' + (estadoGrabadora.durationMillis / 1000).toFixed(1) + ' s' : 'Listo para grabar'}
        </Text>
        {/* Explica por qué el botón Grabar está desactivado */}
        {sinPermiso && (
          <Aviso
            texto={
              'No se puede grabar porque falta el permiso del micrófono. Actívalo en los ' +
              'ajustes del móvil (permisos de la app) y vuelve a abrir la aplicación.'
            }
          />
        )}
      </Tarjeta>

      {uriGrabacion && (
        <Tarjeta titulo="Última grabación" icono="play" color={COLOR}>
          <View style={styles.reproductor}>
            <Boton titulo="Reproducir" icono="play" color={COLOR} pequeno onPress={reproducir} />
            <View style={styles.barra}>
              {/* El ancho de la parte rellena es el % que lleva sonado */}
              <View
                style={[
                  styles.relleno,
                  { width: estado.duration > 0 ? `${Math.min(100, (estado.currentTime / estado.duration) * 100)}%` : '0%' },
                ]}
              />
            </View>
            {/* toFixed(1) = mostrar con 1 decimal */}
            <Text style={styles.tiempo}>
              {estado.currentTime.toFixed(1)} / {estado.duration.toFixed(1)} s
            </Text>
          </View>
        </Tarjeta>
      )}

      <Tarjeta
        titulo="Mis notas de voz"
        ayuda={listaNotas.length === 0 ? 'Aún no has grabado ninguna' : listaNotas.length + ' guardadas en esta sesión'}
        icono="list"
        color={COLOR}
      >
        {/* Lista de notas: cada una con su botón Reproducir / Pausa */}
        {listaNotas.map((nota, i) => {
          const sonando = nota.uri === uriNotaPuesta && estado.playing;
          return (
            <View key={nota.uri} style={[styles.nota, sonando && styles.notaSonando]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={sonando ? 'Pausa' : 'Reproducir'}
                onPress={() => reproducirNota(nota)}
                style={({ pressed }) => [styles.botonNota, pressed && styles.pulsado]}
              >
                <Ionicons name={sonando ? 'pause' : 'play'} size={18} color={colores.sobreColor} />
              </Pressable>
              <Text style={styles.nombreNota}>Nota {i + 1}</Text>
              <Text style={styles.duracionNota}>{minutos(nota.duracion / 1000)}</Text>
            </View>
          );
        })}
      </Tarjeta>
    </View>
  );
}

const styles = StyleSheet.create({
  audio: { width: '100%', gap: 16 },
  zonaGrabar: { height: 130, justifyContent: 'center', alignItems: 'center' },
  latido: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: apartados.audio.suave,
  },
  botonGrabar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botonGrabando: { backgroundColor: colores.peligro },
  desactivado: { opacity: 0.35 },
  pulsado: { opacity: 0.75, transform: [{ scale: 0.96 }] },
  contador: { textAlign: 'center', fontSize: 15, fontWeight: '700', color: colores.textoSuave, fontVariant: ['tabular-nums'] },
  reproductor: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  barra: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colores.borde, overflow: 'hidden' },
  relleno: { height: '100%', backgroundColor: COLOR },
  tiempo: { fontSize: 13, color: colores.textoSuave, fontVariant: ['tabular-nums'] },
  nota: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: radio.m,
    backgroundColor: colores.superficieSuave,
  },
  notaSonando: { backgroundColor: apartados.audio.suave },
  botonNota: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nombreNota: { flex: 1, fontSize: 15, fontWeight: '700', color: colores.texto },
  duracionNota: { fontSize: 14, color: colores.textoSuave, fontVariant: ['tabular-nums'] },
});
