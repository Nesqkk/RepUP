# Arquitetura

Mobile → API REST NestJS → Prisma → PostgreSQL. JWT com expiração de um dia, senha com bcrypt e token no SecureStore. A API filtra recursos privados pelo identificador autenticado.

## Modelo
User 1:1 UserProfile; User 1:N Workout, WorkoutSession e BodyMeasurement. Workout 1:N WorkoutExercise; Exercise 1:N WorkoutExercise. WorkoutSession 1:N ExerciseSet. Ficha planejada separada da sessão executada. Objetivo fica no perfil e histórico físico em BodyMeasurement no MVP.

## Fluxo
Cadastro → perfil → ficha → sessão → séries → encerramento → evolução. O cadastro não obriga completar perfil nesta versão. Descanso usa contador local; não garante execução em segundo plano.

## Próximas etapas
Separar controller em módulos de autenticação, perfil, exercícios, treinos e progresso; dividir App.tsx em telas e componentes; adicionar navegação nativa, gráficos, identidade vetorial, testes e migrations. Implementar tratamento de erros, segurança de produção e acessibilidade.
