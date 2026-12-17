import React from 'react';
import { Image, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, s } from './theme';

const art: Record<string, number> = {
  'Supino reto': require('../assets/exercises/Peito.png'),
  Agachamento: require('../assets/exercises/Pernas.png'),
  'Remada baixa': require('../assets/exercises/Costas.png'),
  'Rosca direta': require('../assets/exercises/biceps.png'),
  Desenvolvimento: require('../assets/exercises/Ombros.png'),
  'Tríceps na polia': require('../assets/exercises/triceps.png'),
};
export function ExerciseArt({ name }: { name: string }) {
  const source = art[name.trim()];
  const frame = { width: 72, height: 72, borderRadius: 12, backgroundColor: C.bg };
  if (!source) return <View style={frame}><Dumbbell /></View>;
  return <Image source={source} resizeMode="contain" style={frame} />;
}

const mark = 'M0 26 13 2H23L10 26ZM15 26 28 2H38L25 26Z';
export function Brand() {
  return (
    <View style={[s.row, { gap: 6 }]}>
      <Svg width={33} height={26} viewBox="0 0 38 28">
        <Path d={mark} fill={C.accent} />
      </Svg>
      <Text style={{ fontSize: 25, letterSpacing: -1.3, fontWeight: '800', color: C.text }}>RepUp</Text>
    </View>
  );
}

// Cylindrical plates share a light source. Draw the rear stack before the grip.
function Plate({ x, r, w }: { x: number; r: number; w: number }) {
  const a = r * 0.46;
  return (
    <G transform={'translate(' + x + ' 0)'}>
      <Path
        d={'M0 ' + -r + ' A' + a + ' ' + r + ' 0 0 0 0 ' + r + ' H' + w + ' V' + -r + 'Z'}
        fill="url(#edge)"
        stroke="#0C0D0E"
        strokeWidth={1.3}
      />
      <Ellipse cx={w} rx={a} ry={r} fill="url(#rim)" />
      <Ellipse cx={w + 1} rx={a - 2} ry={r - 3} fill="url(#face)" />
      <Ellipse cx={w + 1} rx={a - 6} ry={r - 12} stroke="#050607" strokeWidth={3} fill="none" />
      <Ellipse cx={w + 1} rx={a - 7} ry={r - 14} stroke={C.accent} strokeWidth={1.6} fill="none" />
      <Ellipse cx={w + 2} rx={a - 11} ry={r - 22} fill="url(#face)" stroke="#393B3F" strokeWidth={1} />
    </G>
  );
}
export function Dumbbell() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 410 300">
      <Defs>
        <LinearGradient id="edge" x1="0%" x2="0%" y1="0%" y2="100%">
          {[
            '#C5C8CB',
            '#60656B',
            '#32353C',
            '#121316',
            '#282A30',
            '#08090B',
            '#15171B',
            '#44484B',
            '#161719',
          ].map((color, i) => (
            <Stop key={i} offset={i / 8} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient id="grip" x1="0%" x2="0%" y1="0%" y2="100%">
          {['#33363D', '#B8BCC0', '#FBFBFC', '#8C9297', '#292A2F', '#151619', '#777D80'].map((color, i) => (
            <Stop key={i} offset={i / 6} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient id="rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.4" stopColor="#505256" />
          <Stop offset="0.9" stopColor="#0C0D0E" />
        </LinearGradient>
        <LinearGradient id="face" x1="0%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0" stopColor="#555A60" />
          <Stop offset="0.5" stopColor="#222427" />
          <Stop offset="1" stopColor="#0E0E10" />
        </LinearGradient>
        <RadialGradient id="glow">
          <Stop offset="0" stopColor={C.primary} stopOpacity=".3" />
          <Stop offset="1" stopColor={C.primary} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx={205} cy={150} rx={205} ry={148} fill="url(#glow)" />
      <G transform="translate(205 150) rotate(-27)">
        {Array.from({ length: 8 }, (_, i) => (
          <Ellipse
            key={i}
            rx={177 + i * 6}
            ry={91 + i * 5}
            stroke={C.accent}
            strokeOpacity={0.25 - i * 0.027}
            fill="none"
          />
        ))}
        <Plate x={-153} w={23} r={67} />
        <Plate x={-128} w={27} r={82} />
        <Plate x={-98} w={21} r={79} />
        <Ellipse cx={-77} rx={10} ry={22} fill="url(#grip)" />
        <Rect x={-77} y={-22} height={44} width={22} fill="url(#grip)" />
        <Rect x={-55} y={-15} height={30} width={126} fill="url(#grip)" />
        {Array.from({ length: 33 }, (_, i) => (
          <Path
            key={i}
            d={'M' + (i * 3 - 38) + ' -14l-8 28m0 -28 8 28'}
            stroke="#0B0D0F"
            opacity=".5"
            strokeWidth=".9"
          />
        ))}
        <Plate x={69} w={22} r={79} />
        <Plate x={94} w={27} r={82} />
        <Plate x={123} w={23} r={67} />
        <Path transform="translate(136 -11) scale(0.68 0.78)" d={mark} fill={C.accent} />
      </G>
    </Svg>
  );
}
