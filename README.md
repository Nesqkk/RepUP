# RepUp 2.0 — preview de desenvolvimento

Baseada no ZIP original, Expo SDK 58. Preserva tabelas e rotas existentes; adiciona dois campos opcionais ao perfil. Não inclui credenciais.

## Atualizar sem perder dados
1. Faça backup do PostgreSQL (pg_dump) e da pasta antiga. Extraia esta versão em outra pasta.
2. Copie o backend/.env original para backend/.env da nova versão, mantendo DATABASE_URL e JWT_SECRET. Não compartilhe esse arquivo.
3. No backend: npm ci; npm run db:generate; npm run db:push; npm run db:seed; npm run dev. Não aceite operações destrutivas. Pare o servidor antigo antes.
4. Em outro terminal, na pasta mobile: npm ci; crie .env com EXPO_PUBLIC_API_URL=http://IP_DO_MAC:3000/api (IP obtido com ipconfig getifaddr en0); npx expo start --clear.
5. Abra Expo Go na mesma rede. Execute npx expo-doctor e npm run typecheck no mobile.

## Escopo
Preview: tema, cards, ilustrações originais decorativas (não demonstram execução), animação de entrada, níveis por sessões, interpretação de números e duração, avaliação inicial e recomendação simples por regras. Não é prescrição clínica. A ficha do personal é manual. A recomendação cria fichas, não calendário semanal completo; não considera BF para prescrever. Questionário inicial simplificado, não substitui triagem profissional. Dados de saúde exigem consentimento e revisão LGPD antes de publicação.

## Testes manuais
Cadastro/login existente, perfil com 1,78 m e quatro dias, calorias com uma hora e 72 kg (265 kcal), ficha manual, recomendação com avaliação negativa para riscos, bloqueio de recomendação sem avaliação, registro de séries, finalização e medidas. Não foi executado build nativo neste ambiente. Não publicar sem revisão de segurança, acessibilidade e testes reais.
