import React, { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { ArrowRight, LogOut, Pencil } from './icons';
import { C, s } from './theme';
import { Button, Field, Reveal } from './ui';
import { Dumbbell } from './visuals';
import { Data } from './model';

type AuthForm = { name: string; email: string; password: string };
export function Account({
  submit,
  busy,
  error,
  clear,
}: {
  submit: (register: boolean, form: AuthForm) => void;
  busy: boolean;
  error: string;
  clear: () => void;
}) {
  const wide = useWindowDimensions().width >= 820;
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const send = () => submit(register, { name, email, password });
  return (
    <View
      style={{
        flexDirection: wide ? 'row' : 'column',
        alignSelf: 'center',
        alignItems: 'center',
        width: '100%',
        maxWidth: 960,
        gap: wide ? 50 : 6,
      }}
    >
      <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', gap: 14 }}>
        <Reveal key={String(register)} lift style={{ height: wide ? 292 : 146 }}>
          <Dumbbell />
        </Reveal>
        {wide && (
          <Text style={[s.title, { fontSize: 49, lineHeight: 52, letterSpacing: -2.5 }]}>
            Treine. Registre.{'\n'}
            <Text style={{ color: C.accent }}>Evolua.</Text>
          </Text>
        )}
      </View>
      <Reveal
        key={String(register)}
        style={{ width: wide ? '48%' : '100%', maxWidth: 460, gap: 20, paddingVertical: 20 }}
      >
        <Text style={[s.eyebrow, { color: C.accent }]}>{register ? 'NOVA CONTA' : 'ACESSO À CONTA'}</Text>
        <Text style={s.title}>{register ? 'Criar conta' : 'Boas-vindas!'}</Text>
        {register && (
          <Field
            label="Nome"
            autoCapitalize="words"
            autoComplete="name"
            value={name}
            onChangeText={setName}
            placeholder="Como prefere ser chamado?"
          />
        )}
        <Field
          label="E-mail"
          autoComplete="email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="voce@exemplo.com"
        />
        <Field
          label="Senha"
          secureTextEntry
          autoComplete={register ? 'new-password' : 'current-password'}
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={send}
          placeholder={register ? 'Pelo menos 8 caracteres' : 'Digite sua senha'}
        />
        {!!error && (
          <Text accessibilityRole="alert" style={s.error}>
            {error}
          </Text>
        )}
        <Button
          disabled={busy}
          onPress={send}
          icon={ArrowRight}
          label={busy ? 'Aguarde…' : register ? 'Cadastrar' : 'Entrar'}
        />
        <Button
          label={register ? 'Já tenho conta' : 'Criar conta'}
          tone="bare"
          compact
          disabled={busy}
          onPress={() => {
            setRegister(!register);
            setPassword('');
            clear();
          }}
        />
      </Reveal>
    </View>
  );
}

export function ProfileCard({
  me,
  edit,
  logout,
  busy,
}: {
  me: Data['me'];
  edit: () => void;
  logout: () => void;
  busy: boolean;
}) {
  const p = me.profile;
  return (
    <View style={s.card}>
      <Text style={s.heading}>{me.name}</Text>
      <Text style={s.muted}>{me.email}</Text>
      {p ? (
        <View style={{ gap: 12 }}>
          {[
            ['Objetivo', p.goal],
            ['Experiência', p.experience],
            ['Frequência', p.frequency + 'x por semana'],
            ['Idade', p.age + ' anos'],
            ['Altura', p.heightCm + ' cm'],
          ].map(([label, value]) => (
            <View style={s.between} key={label}>
              <Text style={s.muted}>{label}</Text>
              <Text style={[s.strong, { flexShrink: 1, textAlign: 'right' }]}>{value}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={s.text}>Complete sua avaliação para personalizar o treino.</Text>
      )}
      <Button
        label={p ? 'Editar perfil' : 'Configurar perfil'}
        icon={Pencil}
        onPress={edit}
        disabled={busy}
      />
      <Button label="Sair" tone="soft" icon={LogOut} disabled={busy} onPress={logout} />
    </View>
  );
}
