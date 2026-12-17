import React, { useEffect, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell as Weight,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trophy,
} from './icons';
import Svg, { Circle } from 'react-native-svg';
import { Data, Session, Workout } from './model';
import { Button, Progress, Round } from './ui';
import { C, s } from './theme';
import { Dumbbell } from './visuals';

export function useRest() {
  const [duration, setDuration] = useState(90);
  const [remaining, setRemaining] = useState(90);
  const [end, setEnd] = useState(0);
  useEffect(() => {
    if (!end) return;
    function update() {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setEnd(0);
    }
    update();
    const interval = setInterval(update, 250);
    return () => clearInterval(interval);
  }, [end]);
  function start(seconds: number, run = true) {
    setDuration(seconds);
    setRemaining(seconds);
    setEnd(run && seconds ? Date.now() + seconds * 1000 : 0);
  }
  function toggle() {
    if (end) setEnd(0);
    else if (remaining) setEnd(Date.now() + remaining * 1000);
    else start(duration || 90);
  }
  return { duration, remaining, start, toggle, running: !!end };
}
export type Rest = ReturnType<typeof useRest>;
export function clock(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

function RestCard({ timer }: { timer: Rest }) {
  const { duration, remaining, running, start, toggle } = timer;
  const perimeter = 2 * Math.PI * 55;
  return (
    <View style={[s.card, { alignItems: 'center', justifyContent: 'space-between', gap: 10 }]}>
      <View style={[s.between, { width: '100%' }]}>
        <Text style={s.strong}>Descanso</Text>
        <Timer color={C.muted} size={19} />
      </View>
      <View style={{ height: 121, width: 121, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={121} height={121} style={{ position: 'absolute' }}>
          <Circle cx={60.5} cy={60.5} r={55} stroke={C.line} strokeWidth={5} fill="none" />
          <Circle
            cx={60.5}
            cy={60.5}
            r={55}
            stroke={C.accent}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            transform="rotate(-90 60.5 60.5)"
            strokeDasharray={[perimeter, perimeter]}
            strokeDashoffset={perimeter * (1 - remaining / (duration || 1))}
          />
        </Svg>
        <Text style={[s.heading, { fontSize: 27, fontVariant: ['tabular-nums'] }]}>{clock(remaining)}</Text>
        <Text style={{ fontSize: 11, color: C.muted }}>
          {!remaining ? 'Fim' : running ? 'Restante' : remaining === duration ? 'Pronto' : 'Pausado'}
        </Text>
      </View>
      <View style={[s.row, { gap: 4 }]}>
        {[30, 60, 90, 120, 180].map((n) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: n === duration }}
            onPress={() => start(n, false)}
            key={n}
            style={{
              padding: 7,
              borderRadius: 9,
              backgroundColor: duration === n ? C.selected : 'transparent',
            }}
          >
            <Text style={{ fontSize: 12, color: duration === n ? C.accent : C.muted }}>{n}s</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.row}>
        <Button
          label={running ? 'Pausar' : remaining && remaining !== duration ? 'Retomar' : 'Iniciar'}
          icon={running ? Pause : Play}
          tone="soft"
          compact
          onPress={toggle}
        />
        <Round label="Reiniciar descanso" icon={RotateCcw} onPress={() => start(duration || 90, false)} />
      </View>
    </View>
  );
}

const dayKey = (d: Date) => d.toDateString();
function dayOffset(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
function durationMs(session: Session) {
  return session.endedAt ? Math.max(0, Date.parse(session.endedAt) - Date.parse(session.startedAt)) : 0;
}
function elapsed(ms: number) {
  const m = Math.floor(ms / 60000);
  if (!m && ms) return '< 1 min';
  return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'min';
}

function Week({ days, today, goal }: { days: Set<string>; today: Date; goal?: number }) {
  const [offset, setOffset] = useState(0);
  const week = Array.from({ length: 7 }, (_, i) =>
    dayOffset(today, i - ((today.getDay() + 6) % 7) + offset * 7),
  );
  const count = week.filter((d) => days.has(dayKey(d))).length;
  return (
    <View style={[s.card, { flexGrow: 1, justifyContent: 'space-between' }]}>
      <View style={s.between}>
        <Text style={s.strong}>
          {!offset
            ? 'Esta semana'
            : week[0].toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }) +
              ' – ' +
              week[6].toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
        </Text>
        <View style={s.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            hitSlop={8}
            onPress={() => setOffset(offset - 1)}
          >
            <ChevronLeft color={C.text} size={21} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            hitSlop={8}
            disabled={!offset}
            onPress={() => setOffset(offset + 1)}
          >
            <ChevronRight color={offset ? C.text : C.outline} size={21} />
          </Pressable>
        </View>
      </View>
      <View style={[s.between, { gap: 3 }]}>
        {week.map((d, i) => {
          const done = days.has(dayKey(d)),
            current = dayKey(d) === dayKey(today);
          return (
            <View key={i} style={{ alignItems: 'center', gap: 9 }}>
              <Text style={{ color: current ? C.accent : C.muted, fontSize: 11 }}>
                {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'][i]}
              </Text>
              <View
                accessibilityLabel={d.getDate() + (done ? ', treino concluído' : '')}
                style={[
                  s.circle,
                  {
                    width: 32,
                    height: 32,
                    backgroundColor: done ? C.accent : C.raised,
                    borderWidth: 1,
                    borderColor: current ? C.accent : 'transparent',
                  },
                ]}
              >
                {done ? (
                  <Check size={17} color={C.ink} />
                ) : (
                  <Text style={[s.label, current && { color: C.accent }]}>{d.getDate()}</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ gap: 10 }}>
        <View style={s.between}>
          <Text style={s.muted}>{goal ? 'Meta semanal' : 'Dias de treino'}</Text>
          <Text style={s.label}>
            {count}
            {goal ? ' / ' + goal : ''} {goal === 1 || (!goal && count === 1) ? 'dia' : 'dias'}
          </Text>
        </View>
        {!!goal && <Progress value={Math.min(1, count / goal)} />}
      </View>
    </View>
  );
}

type Props = {
  data: Data;
  timer: Rest;
  busy: boolean;
  ongoing?: Session;
  openProfile: () => void;
  workouts: () => void;
  launch: (w: Workout) => void;
  generate: () => void;
  history: () => void;
};
export function Home({
  data,
  timer,
  busy,
  ongoing,
  openProfile,
  workouts,
  launch,
  generate,
  history,
}: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 1010,
    small = width < 660;
  const [now, setNow] = useState(() => new Date());
  const [index, select] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);
  const { me, sessions, workouts: list } = data;
  const profile = me.profile;
  const finished = sessions.filter((x) => x.endedAt);
  const days = new Set(finished.map((x) => dayKey(new Date(x.startedAt))));
  const month = finished.filter((x) => {
    const d = new Date(x.startedAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  let streak = 0;
  const start = days.has(dayKey(now)) ? 0 : 1;
  while (days.has(dayKey(dayOffset(now, -streak - start)))) streak++;
  const metrics = [
    { icon: Weight, label: 'Treinos no mês', value: month.length },
    {
      icon: Clock3,
      label: 'Tempo no mês',
      value: elapsed(month.reduce((sum, x) => sum + durationMs(x), 0)),
    },
    { icon: Flame, label: 'Sequência', value: streak + (streak === 1 ? ' dia' : ' dias') },
  ];
  const current = ongoing
    ? list.find((w) => w.id === ongoing.workoutId)
    : list.length
      ? list[index % list.length]
      : undefined;
  const recommend = profile?.healthStatus === 'Não';
  const action = current
    ? ongoing
      ? 'Retomar treino'
      : 'Iniciar treino'
    : !profile
      ? 'Configurar perfil'
      : recommend
        ? 'Gerar meu treino'
        : 'Ver treinos';
  const detail = current
    ? current.items.length +
      ' exercícios  ·  ' +
      current.items.reduce((sum, item) => sum + item.sets, 0) +
      ' séries'
    : !profile
      ? 'Defina seu objetivo e sua rotina.'
      : recommend
        ? 'Monte uma ficha com base no seu perfil.'
        : 'Se houver limitações, procure orientação profissional antes de treinar.';
  return (
    <View style={{ gap: 16 }}>
      <View style={[s.between, { marginBottom: 5 }]}>
        <Text style={[s.title, { flex: 1, fontSize: small ? 31 : 39, lineHeight: 46 }]} numberOfLines={2}>
          Olá, {me.name.trim().split(/\s+/)[0]}
          <Text style={{ color: C.accent }}>.</Text>
        </Text>
        {!small && (
          <View style={s.row}>
            <CalendarDays size={17} color={C.muted} />
            <Text style={s.muted}>
              {now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </Text>
          </View>
        )}
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16 }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 16, minWidth: 0 }}>
          <View
            style={[
              s.card,
              {
                padding: small ? 21 : 30,
                minHeight: wide ? 295 : 263,
                overflow: 'hidden',
                justifyContent: 'space-between',
                backgroundColor: C.hero,
              },
            ]}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: small ? '46%' : '52%',
                height: '100%',
                right: 0,
                top: small ? '13%' : 0,
              }}
            >
              <Dumbbell />
            </View>
            <View style={[s.row, { gap: 8 }]}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.accent }} />
              <Text style={[s.eyebrow, { color: C.accent }]}>
                {ongoing ? 'EM ANDAMENTO' : 'PRÓXIMO TREINO'}
              </Text>
            </View>
            <View style={{ gap: 9, width: small ? '66%' : '54%' }}>
              <Text
                style={[s.title, small && { fontSize: 26, lineHeight: 30, letterSpacing: -0.9 }]}
                numberOfLines={3}
              >
                {current
                  ? current.name.replace(/^RepUp • /, '')
                  : !profile
                    ? 'Vamos começar?'
                    : 'Sua primeira ficha'}
              </Text>
              <Text
                style={[
                  s.muted,
                  { color: C.label },
                  small && { maxWidth: '86%', fontSize: 13, lineHeight: 18 },
                ]}
              >
                {detail}
              </Text>
            </View>
            <View style={s.row}>
              <Button
                label={action}
                compact={small}
                icon={ArrowUpRight}
                disabled={busy}
                onPress={
                  current ? () => launch(current) : !profile ? openProfile : recommend ? generate : workouts
                }
              />
              {!ongoing && list.length > 1 && (
                <Round
                  label="Próxima ficha"
                  icon={ChevronRight}
                  onPress={() => select((index + 1) % list.length)}
                />
              )}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: small ? 7 : 13 }}>
            {metrics.map(({ icon: Icon, label, value }) => (
              <View
                key={label}
                style={[
                  s.card,
                  { flex: 1, padding: small ? 10 : 18, borderRadius: small ? 16 : 20, gap: small ? 7 : 12 },
                ]}
              >
                <Icon size={small ? 18 : 21} color={C.accent} />
                <Text style={[s.heading, small && { fontSize: width < 380 ? 15 : 18, lineHeight: 22 }]}>
                  {value}
                </Text>
                <Text style={[s.muted, small && { fontSize: 11, lineHeight: 15 }]}>{label}</Text>
              </View>
            ))}
          </View>
          <Pressable accessibilityRole="button" onPress={history} style={[s.card, s.between]}>
            <View style={{ gap: 7, flex: 1 }}>
              <Text style={s.strong}>Último treino</Text>
              <Text style={s.muted}>
                {finished.length
                  ? finished[0].workout.name +
                    '  ·  ' +
                    new Date(finished[0].startedAt).toLocaleDateString('pt-BR')
                  : 'Seus treinos concluídos vão aparecer aqui.'}
              </Text>
            </View>
            <ArrowUpRight size={21} color={C.text} />
          </Pressable>
        </View>
        <View style={{ gap: 16, width: wide ? '32%' : undefined, minWidth: wide ? 293 : undefined }}>
          <Week days={days} today={now} goal={profile?.frequency} />
          <RestCard timer={timer} />
        </View>
      </View>
      <View style={[s.card, { gap: 11 }]}>
        <View style={s.between}>
          <View style={s.row}>
            <Trophy size={19} color={C.accent} />
            <Text style={s.strong}>
              {finished.length >= 30 ? 'Athlete' : finished.length >= 5 ? 'Challenger' : 'Rookie'}
            </Text>
          </View>
          <Text style={s.muted}>
            {finished.length} {finished.length === 1 ? 'treino concluído' : 'treinos concluídos'}
          </Text>
        </View>
        <Progress value={Math.min(finished.length / 5, 1)} />
        <View style={[s.between, { flexWrap: 'wrap' }]}>
          <Text style={s.muted}>
            Primeira meta · {Math.min(finished.length, 5)} de 5 treinos
            {data.measurements.length
              ? '   /   ' + data.measurements[0].weightKg.toLocaleString('pt-BR') + ' kg'
              : ''}
          </Text>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={workouts} style={s.row}>
            <Text style={s.label}>Minhas fichas ({list.length})</Text>
            <ArrowRight color={C.accent} size={16} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function History({ sessions }: { sessions: Session[] }) {
  const list = sessions.filter((x) => x.endedAt);
  return (
    <View style={s.card}>
      <Text style={s.heading}>Histórico de treinos</Text>
      {!list.length && <Text style={s.muted}>Nenhum treino concluído.</Text>}
      {list.map((session) => (
        <View key={session.id} style={{ gap: 5 }}>
          <Text style={s.strong}>{session.workout.name}</Text>
          <Text style={s.muted}>
            {new Date(session.startedAt).toLocaleDateString('pt-BR')} · {elapsed(durationMs(session))} ·{' '}
            {session.sets.length} séries
          </Text>
        </View>
      ))}
    </View>
  );
}
