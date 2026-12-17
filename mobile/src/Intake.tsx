import React, { useState, useEffect } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import {
  Activity,
  ArrowRight,
  ArrowLeft,
  Check,
  ChartNoAxesColumnIncreasing,
  Dumbbell,
  Flame,
  HeartPulse,
  LucideIcon,
  Plus,
  Minus,
  Sprout,
  Trophy,
  Zap,
} from './icons';
import { checked, height, number } from './numbers';
import { Button, Field, Reveal, Round } from './ui';
import { C, s } from './theme';
import { Profile } from './model';
import { Dumbbell as Weight } from './visuals';

type Choice = [string, LucideIcon, string?];
const goals: Choice[] = [
  ['Ganhar massa', Dumbbell],
  ['Aumentar força', Zap],
  ['Perder peso', Flame],
  ['Melhorar o condicionamento', Activity],
  ['Outro objetivo', Plus],
];
const levels: Choice[] = [
  ['Iniciante', Sprout, 'Estou começando ou voltando a treinar.'],
  ['Intermediário', ChartNoAxesColumnIncreasing, 'Já treino com regularidade.'],
  ['Avançado', Trophy, 'Tenho experiência com treinos intensos.'],
];
const steps = ['Objetivo', 'Experiência', 'Frequência', 'Medidas', 'Saúde'];
const prompts = [
  'Qual é seu objetivo?',
  'Como é sua experiência com treino?',
  'Quantos dias por semana?',
  'Quais são suas medidas?',
  'Como está sua saúde?',
];

function Options({
  items,
  value,
  choose,
}: {
  items: Choice[];
  value: string;
  choose: (v: string) => void;
}) {
  return (
    <View style={{ gap: 9 }}>
      {items.map(([label, Icon, detail]) => {
        const on = value === label;
        return (
          <Pressable
            key={label}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => choose(label)}
            style={({ pressed }) => [
              s.row,
              {
                gap: 14,
                borderRadius: 16,
                padding: 13,
                borderWidth: 1,
                borderColor: C.line,
                backgroundColor: pressed ? C.raised : C.card,
              },
              on && s.selected,
            ]}
          >
            <View style={[s.circle, { backgroundColor: on ? C.accent : C.raised }]}>
              <Icon color={on ? C.ink : C.text} size={21} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.strong}>{label}</Text>
              {detail && <Text style={s.muted}>{detail}</Text>}
            </View>
            <View
              style={{
                borderRadius: 11,
                width: 21,
                height: 21,
                borderWidth: 1,
                borderColor: on ? C.accent : C.outline,
                backgroundColor: on ? C.accent : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {on && (
                <Reveal>
                  <Check color={C.ink} size={15} />
                </Reveal>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function Question({
  label,
  items,
  value,
  choose,
}: {
  label: string;
  items: string[];
  value: string;
  choose: (v: string) => void;
}) {
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.strong}>{label}</Text>
      <View style={[s.row, { flexWrap: 'wrap', gap: 7 }]}>
        {items.map((item) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: item === value }}
            key={item}
            onPress={() => choose(item)}
            style={[s.input, { minHeight: 44, paddingVertical: 10 }, item === value && s.selected]}
          >
            <Text style={[s.text, item === value && { color: C.accent }]}>{item}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type MeasureProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  integer?: boolean;
  min: number;
  max: number;
  increment: number;
  parse?: (text: string) => number;
};
function Measure({
  label,
  value,
  onChange,
  placeholder,
  integer,
  min,
  max,
  increment,
  parse = number,
}: MeasureProps) {
  const current = parse(value);
  const change = (delta: number) =>
    onChange((Math.round((current + delta) * 10) / 10).toString().replace('.', ','));
  const valid = Number.isFinite(current) && current >= min && current <= max;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
      <View style={{ flex: 1 }}>
        <Field
          label={label}
          value={value}
          placeholder={placeholder}
          keyboardType={integer ? 'number-pad' : 'decimal-pad'}
          onChangeText={onChange}
        />
      </View>
      <View style={[s.row, { marginBottom: 4, gap: 6 }]}>
        <Round
          disabled={!valid || current - increment < min}
          label={'Diminuir ' + label}
          icon={Minus}
          onPress={() => change(-increment)}
        />
        <Round
          disabled={!valid || current + increment > max}
          label={'Aumentar ' + label}
          icon={Plus}
          onPress={() => change(increment)}
        />
      </View>
    </View>
  );
}

type Props = {
  onStep: () => void;
  profile: Profile | null;
  busy: boolean;
  cancel: () => void;
  save: (profile: Profile, measurement?: { weightKg: number; bodyFat: number | null }) => void;
};

export function Intake({ onStep, profile: p, cancel, save, busy }: Props) {
  const wide = useWindowDimensions().width >= 880;
  const [step, setStep] = useState(0);
  useEffect(() => {
    onStep();
  }, [step, onStep]);
  const [error, setError] = useState('');
  const [goal, setGoal] = useState(p?.goal ?? '');
  const [custom, setCustom] = useState(!!p && !goals.slice(0, -1).some(([x]) => x === p.goal));
  const [experience, setExperience] = useState(p?.experience ?? '');
  const [frequency, setFrequency] = useState(p?.frequency ?? 0);
  const [age, setAge] = useState(p ? String(p.age) : '');
  const [size, setSize] = useState(p ? String(p.heightCm) : '');
  const [weight, setWeight] = useState('');
  const [fat, setFat] = useState('');
  const [exam, setExam] = useState(p?.examStatus ?? '');
  const [health, setHealth] = useState(p?.healthStatus ?? '');
  const [other, setOther] = useState(custom ? goal : '');
  const objective = custom ? other.trim() : goal;
  useEffect(() => {
    setError('');
  }, [objective, custom, experience, frequency, age, size, weight, fat, exam, health]);
  const last = step === steps.length - 1;
  const next = () => {
    setError('');
    if (step === 0 && (!objective || objective.length > 200))
      return setError('Escolha ou escreva seu objetivo em até 200 caracteres.');
    if (step === 1 && !experience) return setError('Escolha seu nível de experiência.');
    if (step === 2 && !frequency) return setError('Escolha de 1 a 7 dias.');
    if (step >= 3) {
      try {
        const years = checked(number(age), 'Idade', 18, 100);
        if (!Number.isInteger(years)) throw Error('Informe sua idade em anos completos.');
        const heightCm = checked(height(size), 'Altura em cm', 80, 250);
        if (fat.trim() && !weight.trim())
          throw Error('Para registrar a gordura corporal, informe também o peso.');
        const measurement = weight.trim()
          ? {
              weightKg: checked(number(weight), 'Peso em kg', 25, 400),
              bodyFat: fat.trim() ? checked(number(fat), 'Gordura em %', 2, 75) : null,
            }
          : undefined;
        if (last) {
          if (!health || !exam) return setError('Responda às duas perguntas para concluir.');
          save(
            {
              age: years,
              heightCm,
              experience,
              frequency,
              goal: objective,
              healthStatus: health,
              examStatus: exam,
            },
            measurement,
          );
          return;
        }
      } catch (e) {
        return setError((e as Error).message);
      }
    }
    setStep(step + 1);
  };
  const labels = [
    objective,
    experience,
    frequency ? frequency + (frequency === 1 ? ' dia por semana' : ' dias por semana') : '',
    age && size ? 'Preenchidas' : '',
    '',
  ];
  return (
    <View
      style={{
        width: '100%',
        maxWidth: 988,
        alignSelf: 'center',
        flexDirection: wide ? 'row' : 'column',
        gap: wide ? 42 : 18,
      }}
    >
      {wide && (
        <View style={[s.card, { width: 320, padding: 26, alignSelf: 'flex-start', gap: 17 }]}>
          <Text style={s.eyebrow}>SEU PERFIL</Text>
          <Reveal key={step} lift style={{ height: 188 }}>
            <Weight />
          </Reveal>
          {steps.map((label, i) => (
            <Pressable
              key={label}
              disabled={busy || i >= step}
              onPress={() => {
                setStep(i);
                setError('');
              }}
              style={s.row}
            >
              <View
                style={[
                  s.circle,
                  { width: 32, height: 32, backgroundColor: i === step ? C.accent : C.raised },
                ]}
              >
                {i < step ? (
                  <Check size={16} color={C.accent} />
                ) : (
                  <Text style={[s.label, { color: i === step ? C.ink : C.muted }]}>{i + 1}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.strong, i > step && { color: C.muted }]}>{label}</Text>
                {i < step && (
                  <Text numberOfLines={1} style={s.muted}>
                    {labels[i]}
                  </Text>
                )}
              </View>
            </Pressable>
          ))}
        </View>
      )}
      <View style={{ flex: wide ? 1 : undefined, gap: 22, paddingVertical: 6 }}>
        <View style={s.between}>
          <Round
            icon={ArrowLeft}
            disabled={busy}
            label={step ? 'Voltar' : 'Cancelar'}
            onPress={() => {
              setError('');
              step ? setStep(step - 1) : cancel();
            }}
          />
          <Text style={[s.eyebrow, { color: C.accent }]}>
            {steps[step].toUpperCase()} / 0{step + 1} DE 05
          </Text>
        </View>
        <View style={[s.row, { gap: 6 }]}>
          {steps.map((name, i) => (
            <View
              key={name}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 4,
                backgroundColor: i <= step ? C.accent : C.line,
              }}
            />
          ))}
        </View>
        <Reveal key={step} style={{ gap: 20 }}>
          <Text accessibilityRole="header" style={[s.title, !wide && { fontSize: 29, lineHeight: 34 }]}>
            {prompts[step]}
          </Text>
          {step === 0 && (
            <>
              <Options
                items={goals}
                value={custom ? 'Outro objetivo' : goal}
                choose={(v) => {
                  setCustom(v === 'Outro objetivo');
                  setGoal(v);
                }}
              />
              {custom && (
                <Field label="Meu objetivo" value={other} onChangeText={setOther} maxLength={200} />
              )}
            </>
          )}
          {step === 1 && (
            <Options
              items={
                experience && !levels.some(([x]) => x === experience)
                  ? [...levels, [experience, Activity]]
                  : levels
              }
              value={experience}
              choose={setExperience}
            />
          )}
          {step === 2 && (
            <>
              <Text style={s.muted}>Escolha uma meta que caiba na sua rotina.</Text>
              <View style={[s.card, { alignItems: 'center', paddingVertical: 36 }]}>
                <Reveal key={frequency}>
                  <Text style={{ fontSize: 80, letterSpacing: -4, fontWeight: '700', color: C.accent }}>
                    {frequency || '–'}
                  </Text>
                </Reveal>
                <Text style={s.strong}>{frequency === 1 ? 'dia' : 'dias'} de treino</Text>
              </View>
              <View style={[s.row, { gap: 5 }]}>
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <Pressable
                    key={i}
                    accessibilityRole="radio"
                    accessibilityLabel={i + (i === 1 ? ' dia' : ' dias')}
                    accessibilityState={{ checked: frequency === i }}
                    onPress={() => setFrequency(i)}
                    style={{
                      flex: 1,
                      height: 53,
                      borderRadius: 14,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: frequency === i ? C.accent : C.raised,
                    }}
                  >
                    <Text style={[s.strong, frequency === i && { color: C.ink }]}>{i}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
          {step === 3 && (
            <>
              <Measure
                label="Idade em anos (18+)"
                placeholder="Ex. 28"
                value={age}
                onChange={setAge}
                integer
                min={18}
                max={100}
                increment={1}
              />
              <Measure
                label="Altura em cm ou m"
                placeholder="Ex. 178 ou 1,78"
                value={size}
                onChange={setSize}
                parse={height}
                min={80}
                max={250}
                increment={1}
              />
              <Measure
                label="Peso em kg (opcional)"
                placeholder="Ex. 72,5"
                value={weight}
                onChange={setWeight}
                min={25}
                max={400}
                increment={0.1}
              />
              <Measure
                label="Gordura corporal em % (opcional)"
                placeholder="Ex. 18"
                value={fat}
                onChange={setFat}
                min={2}
                max={75}
                increment={0.1}
              />
              {p && <Text style={s.muted}>Preencha o peso apenas para adicionar uma nova medição.</Text>}
            </>
          )}
          {last && (
            <>
              <Question
                label="Você realizou exames recentemente?"
                items={['Sim', 'Não', 'Prefiro não informar']}
                value={exam}
                choose={setExam}
              />
              <Question
                label="Tem dor no peito, desmaios, lesão, restrição médica ou outra limitação para treinar?"
                items={['Não', 'Sim', 'Não sei']}
                value={health}
                choose={setHealth}
              />
              <View style={[s.card, s.row]}>
                <HeartPulse color={C.accent} />
                <Text style={[s.muted, { flex: 1 }]}>
                  Exames não substituem avaliação profissional. Se houver sintomas ou restrições, procure
                  orientação antes de treinar.
                </Text>
              </View>
            </>
          )}
        </Reveal>
        {!!error && (
          <Text accessibilityRole="alert" style={s.error}>
            {error}
          </Text>
        )}
        <Button
          label={last ? (busy ? 'Salvando…' : 'Salvar perfil') : 'Continuar'}
          disabled={busy}
          icon={last ? Check : ArrowRight}
          onPress={next}
        />
        {!p && <Button label="Completar depois" onPress={cancel} disabled={busy} tone="bare" compact />}
      </View>
    </View>
  );
}
