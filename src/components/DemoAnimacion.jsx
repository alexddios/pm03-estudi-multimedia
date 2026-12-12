import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { apartados, colores, radio } from '../constants/colores';
import Tarjeta from './ui/Tarjeta';
import Boton from './ui/Boton';

const COLOR = apartados.animacion.color;

// Demo 5: entrada animada y bucle con limpieza (CA f)
export default function DemoAnimacion() {
  const [mensaje, setMensaje] = useState('sin empezar');

  // Animated.Value es el número que cambia. useRef lo conserva entre repintados
  const progreso = useRef(new Animated.Value(0)).current; // de 0 a 1
  const escala = useRef(new Animated.Value(1)).current;

  // Animación 1: entrada
  function entrar() {
    progreso.setValue(0); // volver al principio
    setMensaje('en marcha');
    Animated.timing(progreso, {
      toValue: 1,
      duration: 800, // milisegundos
      easing: Easing.out(Easing.cubic), // frena al final
      useNativeDriver: true,
    }).start(({ finished }) => setMensaje(finished ? 'finalizada' : 'interrumpida'));
  }

  // Interpolación: el mismo valor 0 → 1 mueve la caja de 80 a 0
  const translateY = progreso.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });

  // Animación 2: bucle que crece y encoge mientras la pantalla está abierta
  useEffect(() => {
    const bucle = Animated.loop(
      Animated.sequence([
        Animated.timing(escala, { toValue: 1.15, duration: 600, useNativeDriver: true }),
        Animated.timing(escala, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    bucle.start();
    return () => bucle.stop(); // limpieza al desmontar
  }, [escala]);

  return (
    <View style={styles.contenedor}>
      <Tarjeta titulo="Entrada" ayuda="Fundido y desplazamiento con Animated.timing" icono="enter" color={COLOR}>
        <View style={styles.escenario}>
          {/* Solo un Animated.View puede usar valores animados */}
          <Animated.View style={[styles.caja, { opacity: progreso, transform: [{ translateY }] }]}>
            <Ionicons name="sparkles" size={42} color={colores.sobreColor} />
          </Animated.View>
        </View>
        <View style={styles.fila}>
          <Boton titulo="Entrar" icono="play" color={COLOR} onPress={entrar} estilo={styles.flex} />
          <View style={styles.estado}>
            <Text style={styles.etiqueta}>Estado</Text>
            <Text style={styles.valor}>{mensaje}</Text>
          </View>
        </View>
      </Tarjeta>

      <Tarjeta titulo="Bucle" ayuda="Crece y encoge mientras la pantalla está abierta" icono="repeat" color={COLOR}>
        <View style={styles.escenarioBucle}>
          <Animated.View style={[styles.circulo, { transform: [{ scale: escala }] }]} />
        </View>
      </Tarjeta>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 16 },
  escenario: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radio.m,
    backgroundColor: colores.superficieSuave,
    overflow: 'hidden',
  },
  caja: {
    width: 120,
    height: 120,
    borderRadius: 28,
    backgroundColor: COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fila: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  flex: { flex: 1 },
  estado: { flex: 1, gap: 2 },
  etiqueta: { fontSize: 12, fontWeight: '700', color: colores.textoTenue, textTransform: 'uppercase', letterSpacing: 0.6 },
  valor: { fontSize: 16, fontWeight: '700', color: colores.texto },
  escenarioBucle: {
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radio.m,
    backgroundColor: colores.superficieSuave,
  },
  circulo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLOR,
  },
});
