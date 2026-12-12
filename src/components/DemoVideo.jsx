import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
// Librería de los apuntes para reproducir vídeo
import { useVideoPlayer, VideoView } from 'expo-video';
// Sirven para escuchar los eventos del reproductor
import { useEvent, useEventListener } from 'expo';
import { apartados, colores, radio } from '../constants/colores';
import Tarjeta from './ui/Tarjeta';
import Boton from './ui/Boton';
import Aviso from './ui/Aviso';

const COLOR = apartados.video.color;

// Las tres fuentes que pide la práctica (F4)
const VIDEO_LOCAL = require('../../assets/video.mp4'); // archivo de la app
const VIDEO_REMOTO = 'https://media.w3.org/2010/05/sintel/trailer.mp4';
const VIDEO_HLS = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8'; // streaming
const VIDEO_ROTO = 'https://example.invalid/no-existe.mp4'; // para probar errores

export default function DemoVideo() {
  const [tiempo, setTiempo] = useState(0);   // segundo actual
  const [finales, setFinales] = useState(0); // veces que ha llegado al final
  const [fuenteActual,setFuenteActual] = useState(VIDEO_LOCAL);

  // Demo 4: crear el reproductor
  const player = useVideoPlayer(VIDEO_LOCAL, (p) => {
    p.timeUpdateEventInterval = 0.5; // avisa del tiempo cada medio segundo
  });

  // useEvent guarda el último dato de un evento y repinta la pantalla
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status });

  // useEventListener ejecuta una función cada vez que ocurre el evento
  useEventListener(player, 'timeUpdate', (e) => setTiempo(e.currentTime));
  useEventListener(player, 'playToEnd', () => setFinales((n) => n + 1));

  // Cambiar de vídeo sin crear otro reproductor
  async function cambiarFuente(fuente) {
    setFuenteActual(fuente);
    try {
      await player.replaceAsync(fuente);
      setTiempo(0);
    } catch (e) {
      Alert.alert('No se puede cargar el vídeo', e.message);
    }
  }
  function reproducirOPausar(){
    if(isPlaying){
      player.pause();
    }else {
      // Si el vídeo ya había llegado al final, volver al principio (no lo hace solo)
      if (player.duration > 0 && player.currentTime >= player.duration - 0.1) {
        player.currentTime = 0;
      }
      player.play();
    }
  }

  // Las fuentes que se pueden elegir, con su texto e icono
  const fuentes = [
    { titulo: 'Local', icono: 'phone-portrait-outline', fuente: VIDEO_LOCAL },
    { titulo: 'Remoto', icono: 'globe-outline', fuente: VIDEO_REMOTO },
    { titulo: 'HLS', icono: 'radio-outline', fuente: VIDEO_HLS },
    { titulo: 'Roto', icono: 'bug-outline', fuente: VIDEO_ROTO },
  ];

  // Texto y color de la etiqueta de estado
  const ESTADOS = {
    idle: 'Sin cargar',
    loading: 'Cargando…',
    readyToPlay: 'Listo',
    error: 'Error',
  };

  return (
    <View style={styles.video}>
      <View style={styles.marco}>
        <VideoView player={player} nativeControls={false} contentFit="contain" style={styles.pantalla} />
      </View>

      {/* Barra de controles propios: -10 s, reproducir/pausa y +10 s */}
      <View style={styles.controles}>
        <Pressable accessibilityRole="button" accessibilityLabel="Atrás 10 segundos" onPress={() => player.seekBy(-10)}
          style={({ pressed }) => [styles.salto, pressed && styles.pulsado]}>
          <Ionicons name="play-back" size={20} color={COLOR} />
          <Text style={styles.textoSalto}>10</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={isPlaying ? 'Pausa' : 'Reproducir'} onPress={reproducirOPausar}
          style={({ pressed }) => [styles.play, pressed && styles.pulsado]}>
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={30} color={colores.sobreColor} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Adelante 10 segundos" onPress={() => player.seekBy(10)}
          style={({ pressed }) => [styles.salto, pressed && styles.pulsado]}>
          <Text style={styles.textoSalto}>10</Text>
          <Ionicons name="play-forward" size={20} color={COLOR} />
        </Pressable>
      </View>

      <View style={styles.datos}>
        {/* status puede ser: idle, loading, readyToPlay o error */}
        <View style={[styles.estado, status === 'error' && styles.estadoError]}>
          <View style={[styles.punto, { backgroundColor: status === 'error' ? colores.peligro : isPlaying ? colores.exito : colores.textoTenue }]} />
          <Text style={styles.textoEstado}>{ESTADOS[status] || status} · {isPlaying ? 'Reproduciendo' : 'Parado'}</Text>
        </View>
        <Text style={styles.texto}>
          {tiempo.toFixed(1)} / {(Number.isFinite(player.duration) ? player.duration : 0).toFixed(1)} s · terminado {finales} {finales === 1 ? 'vez' : 'veces'}
        </Text>
      </View>

      {status === 'error' && (
        <Aviso texto="No se ha podido cargar el vídeo. Revisa tu conexión y pulsa Reintentar.">
          <Boton titulo="Reintentar" icono="refresh" pequeno color={colores.peligro} onPress={() => cambiarFuente(fuenteActual)} />
        </Aviso>
      )}

      <Tarjeta titulo="Fuente del vídeo" ayuda="Cambia de vídeo sin crear otro reproductor" icono="film" color={COLOR}>
        {/* Las cuatro fuentes en una fila, la elegida rellena */}
        <View style={styles.fuentes}>
          {fuentes.map((f) => {
            const elegida = f.fuente === fuenteActual;
            return (
              <Pressable
                key={f.titulo}
                accessibilityRole="radio"
                accessibilityState={{ checked: elegida }}
                onPress={() => cambiarFuente(f.fuente)}
                style={({ pressed }) => [styles.fuente, elegida && styles.fuenteElegida, pressed && styles.pulsado]}
              >
                <Ionicons name={f.icono} size={18} color={elegida ? colores.sobreColor : COLOR} />
                <Text style={[styles.textoFuente, elegida && styles.textoFuenteElegida]}>{f.titulo}</Text>
              </Pressable>
            );
          })}
        </View>
      </Tarjeta>
    </View>
  );
}

const styles = StyleSheet.create({
  video: {
    width: '100%',
    gap: 16,
  },
  marco: {
    borderRadius: radio.l,
    overflow: 'hidden',
    backgroundColor: colores.negro,
  },
  pantalla: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  controles: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 },
  play: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  salto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 22,
    backgroundColor: apartados.video.suave,
  },
  textoSalto: { fontSize: 14, fontWeight: '800', color: COLOR },
  pulsado: { opacity: 0.7, transform: [{ scale: 0.96 }] },
  datos: { alignItems: 'center', gap: 6 },
  estado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radio.pildora,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  estadoError: { backgroundColor: colores.peligroSuave, borderColor: colores.peligroSuave },
  punto: { width: 8, height: 8, borderRadius: 4 },
  textoEstado: { fontSize: 13, fontWeight: '700', color: colores.texto },
  texto: { textAlign: 'center', color: colores.textoSuave, fontSize: 13, fontVariant: ['tabular-nums'] },
  fuentes: { flexDirection: 'row', gap: 8 },
  fuente: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: radio.m,
    borderWidth: 1.5,
    borderColor: apartados.video.suave,
    backgroundColor: colores.superficie,
  },
  fuenteElegida: { backgroundColor: COLOR, borderColor: COLOR },
  textoFuente: { fontSize: 13, fontWeight: '700', color: COLOR },
  textoFuenteElegida: { color: colores.sobreColor },
});
