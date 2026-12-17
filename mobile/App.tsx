import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  Check,
  Dumbbell,
  Flame,
  House,
  Plus,
  RefreshCw,
  UserRound,
} from './src/icons';
import * as storage from './src/storage';
import { C, s } from './src/theme';
import { number, duration, checked } from './src/numbers';
import { Brand, ExerciseArt } from './src/visuals';
import { Account, ProfileCard } from './src/Account';
import { Home, History, clock, useRest } from './src/Home';
import { Intake } from './src/Intake';
import { Button, Field, Reveal, Round } from './src/ui';
import { Data, Session, Workout, loadData, request } from './src/model';

const tabs = {
  Início: House,
  Treinos: Dumbbell,
  Evolução: ChartNoAxesCombined,
  Calorias: Flame,
  Perfil: UserRound,
};
type Tab = keyof typeof tabs;
function Navigation({ tab, go, wide }: { tab: Tab; go: (t: Tab) => void; wide: boolean }) {
  return (
    <View
      style={{
        flexDirection: wide ? 'column' : 'row',
        justifyContent: wide ? 'flex-start' : 'space-evenly',
        padding: wide ? 12 : 5,
        borderColor: C.line,
        borderRightWidth: wide ? 1 : 0,
        borderTopWidth: wide ? 0 : 1,
        gap: wide ? 10 : 1,
        backgroundColor: C.panel,
      }}
    >
      {(Object.keys(tabs) as Tab[]).map((item) => {
        const Icon = tabs[item];
        const on = tab === item;
        const color = on ? C.accent : C.muted;
        return (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => go(item)}
            style={({ pressed }) => ({
              alignItems: 'center',
              gap: 6,
              width: wide ? 76 : undefined,
              flex: wide ? undefined : 1,
              borderRadius: 16,
              paddingVertical: wide ? 14 : 9,
              backgroundColor: on ? C.selected : pressed ? C.raised : 'transparent',
            })}
          >
            <Icon size={22} color={color} strokeWidth={1.8} />
            <Text style={{ color, fontSize: wide ? 12 : 10, fontWeight: '600' }}>{item}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function notify(message: string) {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert('RepUp', message);
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" />
        <RepUp />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function RepUp() {
  const { width } = useWindowDimensions();
  const wide = width >= 880;
  const [auth, setAuth] = useState<{ token: string; data: Data } | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('Início');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const timer = useRest();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const top = useCallback(() => scroll.current?.scrollTo({ y: 0, animated: false }), []);
  function go(item: Tab) {
    setTab(item);
    setEditing(false);
    top();
  }
  function edit() {
    setEditing(true);
    top();
  }

  useEffect(() => {
    let alive = true;
    async function restore() {
      try {
        const token = await storage.getItem('token');
        if (token) {
          const data = await loadData(token);
          if (alive) setAuth({ token, data });
        }
      } catch {
        if (alive) setError('Sessão indisponível. Entre novamente.');
      } finally {
        if (alive) setLoading(false);
      }
    }
    restore();
    return () => {
      alive = false;
    };
  }, []);

  const token = auth?.token ?? '';
  const data = auth?.data;
  const [currentSession, chooseSession] = useState('');
  const unfinished = data?.sessions.filter((x) => !x.endedAt) ?? [];
  const ongoing = unfinished.find((x) => x.id === currentSession) ?? unfinished[0];
  const active = ongoing && data?.workouts.find((w) => w.id === ongoing.workoutId);
  const api = (path: string, body: unknown) => request(path, token, body);
  async function refresh() {
    setAuth({ token, data: await loadData(token) });
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (auth) notify(message);
      else setError(message);
    } finally {
      setBusy(false);
    }
  }

  const generate = () =>
    run(async () => {
      await api('/recommendations', {});
      await refresh();
      go('Treinos');
    });
  const launch = (workout: Workout) =>
    run(async () => {
      if (!ongoing && data) {
        const session = await request<Omit<Session, 'workout' | 'sets'>>('/sessions', token, {
          workoutId: workout.id,
        });
        setAuth({
          token,
          data: { ...data, sessions: [{ ...session, workout, sets: [] }, ...data.sessions] },
        });
      }
      go('Treinos');
    });
  const logout = () =>
    run(async () => {
      await storage.removeItem('token');
      setAuth(null);
      chooseSession('');
      setFields({});
      setMode('');
      setSelected([]);
      timer.start(90, false);
      go('Início');
    });
  const val = (k: string) => fields[k] || '';
  const numeric = (key: string, fallback = 0) =>
    checked(val(key).trim() ? number(val(key)) : fallback, key, 0, 1000);
  const input = (key: string, label: string) => (
    <Field
      key={key}
      label={label}
      value={val(key)}
      onChangeText={(v) => setFields((f) => ({ ...f, [key]: v }))}
    />
  );
  const mass = val('mass') ? number(val('mass')) : data?.measurements[0]?.weightKg;
  const mins = duration(val('minutes'));
  const kcal =
    mins > 0 && mins <= 1440 && mass && mass >= 25 && mass <= 400
      ? Math.round((3.5 * 3.5 * mass * mins) / 200)
      : null;
  const nav = data && !editing ? <Navigation wide={wide} tab={tab} go={go} /> : null;
  const inApp = !!nav;
  const home = tab === 'Início' && inApp;
  const initials = data?.me.name
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

  return (
    <View
      style={{
        flex: 1,
        maxWidth: 1310,
        width: '100%',
        alignSelf: 'center',
        paddingHorizontal: wide ? 26 : 0,
        paddingBottom: wide ? 22 : 0,
      }}
    >
      <View style={[s.between, { paddingHorizontal: wide ? 5 : 18, height: wide ? 80 : 65 }]}>
        <Brand />
        {data && (
          <View style={s.row}>
            {inApp && (
              <Round icon={RefreshCw} label="Atualizar" disabled={busy} onPress={() => run(refresh)} />
            )}
            {editing ? (
              <Button compact tone="soft" label="Sair" onPress={logout} disabled={busy} />
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Abrir perfil"
                onPress={() => go('Perfil')}
                style={[s.circle, { backgroundColor: C.selected }]}
              >
                <Text style={[s.label, { color: C.accent }]}>{initials}</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
      <View
        style={{
          flex: 1,
          flexDirection: wide ? 'row' : 'column',
          backgroundColor: C.panel,
          borderRadius: wide ? 32 : 0,
          borderWidth: wide ? 1 : 0,
          borderColor: C.line,
          overflow: 'hidden',
        }}
      >
        {wide && nav}
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: wide ? 28 : 14,
            paddingTop: wide ? 26 : 16,
            paddingBottom: 28,
            justifyContent: inApp ? 'flex-start' : 'center',
          }}
        >
          {loading ? (
            <ActivityIndicator color={C.accent} />
          ) : !data ? (
            <Account
              busy={busy}
              error={error}
              clear={() => setError('')}
              submit={(register, form) =>
                run(async () => {
                  const { token } = await request<{ token: string }>(
                    register ? '/register' : '/login',
                    '',
                    form,
                  );
                  const account = await loadData(token);
                  await storage.setItem('token', token);
                  setAuth({ token, data: account });
                  if (register) edit();
                  else go('Início');
                })
              }
            />
          ) : editing ? (
            <Intake
              onStep={top}
              profile={data.me.profile}
              busy={busy}
              cancel={() => go(tab)}
              save={(profile, measurement) =>
                run(async () => {
                  await api('/profile', profile);
                  if (measurement) await api('/measurements', measurement);
                  await refresh();
                  go('Início');
                })
              }
            />
          ) : (
            <Reveal
              key={tab}
              style={{ gap: 18, width: '100%', maxWidth: home ? 1160 : 760, alignSelf: 'center' }}
            >
              {!home && (
                <Text accessibilityRole="header" style={s.title}>
                  {tab}
                </Text>
              )}
              {home && (
                <Home
                  data={data}
                  busy={busy}
                  timer={timer}
                  ongoing={ongoing}
                  launch={launch}
                  openProfile={edit}
                  workouts={() => go('Treinos')}
                  generate={generate}
                  history={() => go('Evolução')}
                />
              )}
              {tab === 'Treinos' && (
                <>
                  {unfinished.length > 1 && (
                    <View style={s.card}>
                      <Text style={s.strong}>Sessões em andamento</Text>
                      {unfinished.map((x) => (
                        <Button
                          key={x.id}
                          label={x.workout.name + ' · ' + new Date(x.startedAt).toLocaleDateString('pt-BR')}
                          disabled={busy}
                          tone={ongoing?.id === x.id ? 'primary' : 'soft'}
                          onPress={() => {
                            chooseSession(x.id);
                            timer.start(90, false);
                          }}
                        />
                      ))}
                    </View>
                  )}
                  {ongoing && active && (
                    <View style={s.card}>
                      <Text style={[s.eyebrow, { color: C.accent }]}>TREINO EM ANDAMENTO</Text>
                      <Text style={s.heading}>{active.name}</Text>
                      <Text style={s.strong}>
                        Descanso ·{' '}
                        {timer.running || timer.remaining !== timer.duration
                          ? clock(timer.remaining)
                          : 'Pronto'}
                      </Text>
                      {active.items.map((i) => (
                        <View key={i.id} style={{ gap: 10, paddingVertical: 10 }}>
                          <Text style={s.strong}>
                            {i.exercise.name} · {i.sets} × {i.reps}
                          </Text>
                          {input('r' + i.id, 'Repetições')}
                          {input('l' + i.id, 'Carga em kg')}
                          <Button
                            tone="soft"
                            disabled={busy}
                            label="Registrar série"
                            onPress={() =>
                              run(async () => {
                                await api('/sessions/' + ongoing.id + '/sets', {
                                  exerciseId: i.exerciseId,
                                  reps: numeric('r' + i.id, i.reps),
                                  loadKg: numeric('l' + i.id),
                                });
                                timer.start(i.restSeconds);
                                notify('Série registrada');
                              })
                            }
                          />
                        </View>
                      ))}
                      <Button
                        label="Finalizar treino"
                        disabled={busy}
                        onPress={() =>
                          run(async () => {
                            await api('/sessions/' + ongoing.id + '/finish', {});
                            timer.start(90, false);
                            await refresh();
                            go('Início');
                          })
                        }
                      />
                    </View>
                  )}
                  {data.workouts.map((w) => (
                    <View key={w.id} style={s.card}>
                      <Text style={s.heading}>{w.name}</Text>
                      {w.items.map((i) => (
                        <Text key={i.id} style={s.text}>
                          {i.exercise.name} · {i.sets} × {i.reps}
                        </Text>
                      ))}
                      {!ongoing && (
                        <Button
                          label="Iniciar treino"
                          icon={ArrowUpRight}
                          disabled={busy}
                          onPress={() => launch(w)}
                        />
                      )}
                    </View>
                  ))}
                  <View style={s.card}>
                    <Text style={s.heading}>Nova ficha</Text>
                    <Button label="Gerar meu treino inteligente" onPress={generate} disabled={busy} />
                    <Button
                      label="Montar com a ficha do meu personal"
                      tone="soft"
                      onPress={() => setMode('personal')}
                    />
                    <Button
                      label="Montar meu próprio treino"
                      tone="soft"
                      onPress={() => setMode('manual')}
                    />
                    {!!mode && (
                      <Reveal style={{ gap: 12 }}>
                        <Text style={s.heading}>
                          {mode === 'personal' ? 'Ficha do personal' : 'Ficha personalizada'}
                        </Text>
                        {input('workout', 'Nome do treino')}
                        {data.exercises.map((x) => {
                          const on = selected.includes(x.id);
                          return (
                            <Pressable
                              accessibilityRole="checkbox"
                              accessibilityState={{ checked: on }}
                              key={x.id}
                              onPress={() =>
                                setSelected((old) =>
                                  old.includes(x.id) ? old.filter((i) => i !== x.id) : [...old, x.id],
                                )
                              }
                              style={[s.input, s.row, on && s.selected]}
                            >
                              <ExerciseArt name={x.name} />
                              <View style={{ flex: 1 }}>
                                <Text style={s.strong}>{x.name}</Text>
                                <Text style={s.muted}>{x.muscle}</Text>
                              </View>
                              {on ? (
                                <Check size={20} color={C.accent} />
                              ) : (
                                <Plus size={20} color={C.muted} />
                              )}
                            </Pressable>
                          );
                        })}
                        {input('sets', 'Séries (padrão 3)')}
                        {input('reps', 'Repetições (padrão 10)')}
                        {input('rest', 'Descanso em segundos (60)')}
                        <Button
                          disabled={busy}
                          label="Salvar ficha"
                          onPress={() =>
                            run(async () => {
                              await api('/workouts', {
                                name: val('workout'),
                                items: selected.map((exerciseId) => ({
                                  exerciseId,
                                  sets: numeric('sets', 3),
                                  reps: numeric('reps', 10),
                                  restSeconds: numeric('rest', 60),
                                })),
                              });
                              setSelected([]);
                              setMode('');
                              await refresh();
                              top();
                            })
                          }
                        />
                      </Reveal>
                    )}
                  </View>
                </>
              )}
              {tab === 'Evolução' && (
                <>
                  <History sessions={data.sessions} />
                  <View style={s.card}>
                    <Text style={s.heading}>Medidas corporais</Text>
                    {input('weight', 'Peso em kg')}
                    {input('fat', 'Gordura corporal em % (opcional)')}
                    {input('waist', 'Cintura em cm (opcional)')}
                    <Button
                      label="Registrar"
                      disabled={busy}
                      onPress={() =>
                        run(async () => {
                          await api('/measurements', {
                            weightKg: numeric('weight'),
                            bodyFat: val('fat') ? numeric('fat') : null,
                            waistCm: val('waist') ? numeric('waist') : null,
                          });
                          await refresh();
                        })
                      }
                    />
                    {data.measurements.map((x) => (
                      <Text key={x.id} style={s.text}>
                        {new Date(x.createdAt).toLocaleDateString('pt-BR')} · {x.weightKg} kg{' '}
                        {x.bodyFat != null ? '· ' + x.bodyFat + '%' : ''}{' '}
                        {x.waistCm != null ? '· ' + x.waistCm + ' cm' : ''}
                      </Text>
                    ))}
                  </View>
                </>
              )}
              {tab === 'Calorias' && (
                <View style={s.card}>
                  <Text style={s.heading}>Estimativa de gasto</Text>
                  {input('minutes', 'Duração (60, 1h, uma hora)')}
                  {input('mass', 'Peso em kg (ou último registro)')}
                  <Text style={s.strong}>Estimativa moderada (3,5 MET)</Text>
                  <Text style={s.text}>
                    {kcal === null ? 'Preencha duração e peso válidos' : kcal + ' kcal'}
                  </Text>
                  <Text style={s.muted}>Valor aproximado, não é uma medição clínica.</Text>
                </View>
              )}
              {tab === 'Perfil' && <ProfileCard me={data.me} edit={edit} busy={busy} logout={logout} />}
            </Reveal>
          )}
        </ScrollView>
        {!wide && nav}
      </View>
    </View>
  );
}
