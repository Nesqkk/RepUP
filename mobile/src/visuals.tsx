import React,{useEffect,useRef} from 'react';
import {Animated,Image,Text,View} from 'react-native';
import {s} from './theme';
const art:Record<string,any>={'Peito':require('../assets/exercises/Peito.png'),'Pernas':require('../assets/exercises/Pernas.png'),'Costas':require('../assets/exercises/Costas.png'),'Bíceps':require('../assets/exercises/biceps.png'),'Ombros':require('../assets/exercises/Ombros.png'),'Tríceps':require('../assets/exercises/triceps.png')};
export function Hero({name}:{name:string}){const opacity=useRef(new Animated.Value(0)).current;useEffect(()=>{Animated.timing(opacity,{toValue:1,duration:450,useNativeDriver:true}).start()},[opacity]);return <Animated.View style={[s.hero,{opacity}]}><Text style={s.heading}>BORA TREINAR, {name.toUpperCase()}.</Text><Image source={require('../assets/exercises/hero.png')} style={s.art} resizeMode="cover"/><Text style={s.muted}>Melhor que ontem. Mais forte amanhã.</Text></Animated.View>}
export function ExerciseArt({muscle}:{muscle:string}){return <Image source={art[muscle]||require('../assets/exercises/hero.png')} style={{width:'100%',height:85,borderRadius:10}} resizeMode="cover"/>}
