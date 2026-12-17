import { Platform, TurboModuleRegistry, type TurboModule } from 'react-native';

export type Profile = {
  age: number;
  heightCm: number;
  goal: string;
  experience: string;
  frequency: number;
  examStatus: string | null;
  healthStatus: string | null;
};
export type Exercise = { id: string; name: string; muscle: string };
export type Workout = {
  id: string;
  name: string;
  items: {
    id: string;
    sets: number;
    reps: number;
    restSeconds: number;
    exercise: Exercise;
    exerciseId: string;
  }[];
};
export type Session = {
  id: string;
  workoutId: string;
  startedAt: string;
  endedAt: string | null;
  workout: { name: string };
  sets: { id: string }[];
};
export type Measurement = {
  id: string;
  weightKg: number;
  bodyFat: number | null;
  waistCm?: number | null;
  createdAt: string;
};
export type Data = {
  me: { name: string; email: string; profile: Profile | null };
  workouts: Workout[];
  exercises: Exercise[];
  sessions: Session[];
  measurements: Measurement[];
};

interface SourceCode extends TurboModule {
  getConstants(): { scriptURL: string };
}

function apiBase() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (__DEV__) {
    if (Platform.OS !== 'web' && process.env.EXPO_PUBLIC_NATIVE_API_URL) {
      return process.env.EXPO_PUBLIC_NATIVE_API_URL;
    }
    // On a phone localhost is the phone itself. Use the computer serving Metro.
    const source = Platform.OS === 'web'
      ? globalThis.location?.href
      : TurboModuleRegistry.get<SourceCode>('SourceCode')?.getConstants().scriptURL;
    if (source?.startsWith('http://')) {
      const { hostname: host, origin } = new URL(source);
      if (/^(127\.0\.0\.1$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) {
        if (Platform.OS !== 'web') return origin + '/_repup/api';
        return 'http://' + host + ':3000/api';
      }
    }
  }
  return 'http://localhost:3000/api';
}

export async function request<T>(path: string, token: string, body?: unknown): Promise<T> {
  const base = apiBase();
  const response = await fetch(base + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(__DEV__ && base.endsWith('/_repup/api') ? { 'X-RepUp-Native': '1' } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw Error(__DEV__
      ? 'Sem conexão com o servidor em ' + base + '. Verifique a rede e tente novamente.'
      : 'Sem conexão com o servidor. Verifique a rede e tente novamente.');
  });
  const result = await response.json();
  if (!response.ok)
    throw Error(typeof result.message === 'string' ? result.message : 'Falha na solicitação');
  return result;
}

export async function loadData(token: string): Promise<Data> {
  const [me, exercises, workouts, sessions, measurements] = await Promise.all([
    request<Data['me']>('/me', token),
    request<Exercise[]>('/exercises', token),
    request<Workout[]>('/workouts', token),
    request<Session[]>('/sessions', token),
    request<Measurement[]>('/measurements', token),
  ]);
  return { me, exercises, workouts, sessions, measurements };
}
