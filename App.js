
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  StatusBar,
  TouchableOpacity,
  Easing,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const stars = Array.from({ length: 45 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  y: (i * 61 + 7) % 100,
  size: i % 4 === 0 ? 4 : 2,
}));

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [count, setCount] = useState(0);
  const [exploded, setExploded] = useState(false);

  const rotate = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const shockwave = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const spin = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );

    spin.start();
    breathing.start();

    return () => {
      spin.stop();
      breathing.stop();
    };
  }, []);

  const rotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const playExplosion = () => {
    setCount(v => v + 1);
    setExploded(true);
    shockwave.setValue(0);

    Animated.timing(shockwave, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start(() => setExploded(false));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderMove: (_, gesture) => {
        setPosition({
          x: gesture.dx,
          y: gesture.dy,
        });
      },

      onPanResponderRelease: (_, gesture) => {
        const distance = Math.sqrt(
          gesture.dx ** 2 + gesture.dy ** 2
        );

        if (distance > 35) playExplosion();

        setPosition({ x: 0, y: 0 });
      },

      onPanResponderTerminate: () => {
        setPosition({ x: 0, y: 0 });
      },
    })
  ).current;

  const shockScale = shockwave.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 3],
  });

  const shockOpacity = shockwave.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [1, 0.8, 0],
  });

  const reset = () => {
    setPosition({ x: 0, y: 0 });
    setCount(0);
    setExploded(false);
    shockwave.stopAnimation();
    shockwave.setValue(0);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#070B1B"
        barStyle="light-content"
      />

      {/* BACKGROUND STARS */}
      <View style={styles.stars}>
        {stars.map((star, i) => (
          <View
            key={i}
            style={[
              styles.star,
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: star.size,
                height: star.size,
              },
            ]}
          />
        ))}
      </View>

      {/* HEADER */}
      <Animated.View style={[styles.header, { opacity: fade }]}>
        <Text style={styles.brand}>COSMIC EXPERIENCE</Text>
        <Text style={styles.title}>EARTH GALAXY</Text>
        <Text style={styles.subtitle}>
          Explore The Beauty Of Our Universe
        </Text>
      </Animated.View>

      {/* RESET */}
      <TouchableOpacity style={styles.reset} onPress={reset}>
        <Text style={styles.resetText}>↻</Text>
      </TouchableOpacity>

      {/* MAIN CARD */}
      <Animated.View style={[styles.card, { opacity: fade }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>PLANET EARTH</Text>
            <Text style={styles.cardSubtitle}>
              Interactive Animation
            </Text>
          </View>

          <View style={styles.badge}>
            <View style={styles.dot} />
            <Text style={styles.badgeText}>LIVE</Text>
          </View>
        </View>

        {/* UNIVERSE */}
        <View style={styles.universe}>
          <Text style={[styles.decor, { top: 45, left: 35 }]}>✦</Text>
          <Text style={[styles.decor, { top: 80, right: 35 }]}>✧</Text>
          <Text style={[styles.decor, { bottom: 65, left: 35 }]}>✧</Text>
          <Text style={[styles.decor, { bottom: 50, right: 35 }]}>✦</Text>

          {/* ORBIT */}
          <Animated.View
            style={[
              styles.orbit,
              { transform: [{ rotate: rotation }] },
            ]}
          >
            <Text style={styles.moon}>🌙</Text>
          </Animated.View>

          {/* GLOW */}
          <Animated.View
            style={[
              styles.glow,
              { transform: [{ scale: pulse }] },
            ]}
          />

          {/* SHOCKWAVE */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.shockwave,
              {
                opacity: shockOpacity,
                transform: [{ scale: shockScale }],
              },
            ]}
          />

          {/* PARTICLES */}
          {exploded && (
            <>
              <Text style={[styles.particle, { top: 65, left: 65 }]}>✨</Text>
              <Text style={[styles.particle, { top: 65, right: 65 }]}>⭐</Text>
              <Text style={[styles.particle, { bottom: 70, left: 65 }]}>💫</Text>
              <Text style={[styles.particle, { bottom: 70, right: 65 }]}>✨</Text>
              <Text style={[styles.particle, { top: 150, left: 20 }]}>🌟</Text>
              <Text style={[styles.particle, { top: 150, right: 20 }]}>🌟</Text>
            </>
          )}

          {/* EARTH DRAG */}
          <View
            {...panResponder.panHandlers}
            style={[
              styles.earthTouch,
              {
                transform: [
                  { translateX: position.x },
                  { translateY: position.y },
                ],
              },
            ]}
          >
            <Animated.Text
              style={[
                styles.earth,
                { transform: [{ rotate: rotation }] },
              ]}
            >
              🌍
            </Animated.Text>
          </View>

          <Text style={styles.dragHint}>
            ☝ TOUCH & DRAG THE EARTH
          </Text>
        </View>

        {/* STATISTICS */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.number}>{count}</Text>
            <Text style={styles.label}>INTERACTIONS</Text>
          </View>

          <View style={styles.line} />

          <View style={styles.stat}>
            <Text style={styles.number}>360°</Text>
            <Text style={styles.label}>ROTATION</Text>
          </View>

          <View style={styles.line} />

          <View style={styles.stat}>
            <Text style={styles.number}>∞</Text>
            <Text style={styles.label}>UNIVERSE</Text>
          </View>
        </View>

        <Text style={styles.instruction}>
          Drag the Earth to activate cosmic effects
        </Text>
      </Animated.View>

      <Text style={styles.footer}>
        MADE WITH REACT NATIVE • MYAPP12
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1B',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  stars: {
    ...StyleSheet.absoluteFillObject,
  },

  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    opacity: 0.7,
  },

  header: {
    marginBottom: 25,
    marginTop: 30,
  },

  brand: {
    color: '#38BDF8',
    fontSize: 10,
    letterSpacing: 4,
    fontWeight: 'bold',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 8,
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 5,
  },

  reset: {
    position: 'absolute',
    top: 50,
    right: 22,
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#182642',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334B75',
  },

  resetText: {
    fontSize: 28,
    color: '#7DD3FC',
  },

  card: {
    backgroundColor: '#111C32',
    borderRadius: 25,
    padding: 17,
    borderWidth: 1,
    borderColor: '#263B5C',
    elevation: 10,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  cardSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 5,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#163B3B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#34D399',
    marginRight: 6,
  },

  badgeText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: 'bold',
  },

  universe: {
    height: 330,
    borderRadius: 20,
    backgroundColor: '#091329',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#24395B',
  },

  decor: {
    position: 'absolute',
    fontSize: 22,
    color: '#7DD3FC',
  },

  orbit: {
    width: 245,
    height: 245,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.35)',
    position: 'absolute',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },

  moon: {
    fontSize: 24,
    marginTop: -13,
  },

  glow: {
    position: 'absolute',
    width: 165,
    height: 165,
    borderRadius: 100,
    backgroundColor: '#0875D1',
    opacity: 0.3,
  },

  shockwave: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 100,
    borderWidth: 5,
    borderColor: '#38BDF8',
    backgroundColor: 'rgba(56,189,248,0.12)',
  },

  particle: {
    position: 'absolute',
    fontSize: 27,
    zIndex: 10,
  },

  earthTouch: {
    width: 175,
    height: 175,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },

  earth: {
    fontSize: 115,
    textAlign: 'center',
  },

  dragHint: {
    position: 'absolute',
    bottom: 20,
    color: '#7DD3FC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 12,
    backgroundColor: '#182640',
    borderRadius: 15,
  },

  stat: {
    alignItems: 'center',
  },

  number: {
    color: '#7DD3FC',
    fontSize: 19,
    fontWeight: 'bold',
  },

  label: {
    color: '#94A3B8',
    fontSize: 8,
    marginTop: 5,
    letterSpacing: 1,
  },

  line: {
    height: 30,
    width: 1,
    backgroundColor: '#34445E',
  },

  instruction: {
    color: '#94A3B8',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 15,
  },

  footer: {
    textAlign: 'center',
    color: '#52627D',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 20,
  },
});
