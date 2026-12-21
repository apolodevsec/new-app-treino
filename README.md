# App Treino

Caderno de treino de musculação, pessoal e offline (Android e iOS). Escopo e decisões em
[Escopo do MVP e stack do app de treino.md](./Escopo%20do%20MVP%20e%20stack%20do%20app%20de%20treino.md).

## Comandos

```bash
npm start            # servidor do Expo (abra no Expo Go ou num development build)
npm test             # Jest
npm run test:watch   # Jest em modo watch, para o ciclo do TDD
npm run test:cov     # cobertura (meta: 90% em src/dominio, 70% no total)
npm run typecheck
npm run lint
npm run format
```

## Estrutura

```
src/
  dominio/       Entidades e serviços em TypeScript puro (sem React, sem banco)
    comum/       Resultado, NormalizadorTexto (RT01), DataCalendario e Relogio (RT02/RT03)
    usuario/     RF01: Usuario, UsuarioService, UsuarioRepository
    peso/        RF02: RegistroPeso, PesoService, PesoRepository
    exercicio/   RF03: Exercicio, GrupoMuscular, catalogoPadrao, ExercicioService
    ficha/       RF04: Ficha, ItemFicha, FichaService, FichaRepository
  infra/
    banco/       BancoDados, ExpoBancoDados, Migrador, migracoes
    repositorios/ Sqlite*Repository
    montarServicos.ts  Raiz de composição
  ui/            Telas, componentes, gráficos (react-native-svg), MensagensErro, hooks
  app/           Rotas do Expo Router (só ligam rotas às telas)
  testes/        Falsos para testes: repositórios em memória, NodeBancoDados (better-sqlite3)
```

## Como trabalhar

1. Escreva o teste e veja falhar.
2. Escreva só o necessário para passar.
3. Refatore com tudo verde.
4. Commit pequeno.

- Serviços devolvem `Resultado<T>` para erros de regra (RT05); a tela traduz com `MensagensErro`.
- Serviços são testados com repositórios em memória (`src/testes`); repositórios, migrações e seed
  com SQLite real em memória via `NodeBancoDados`.
- Nunca altere uma migração publicada: acrescente uma nova versão em `migracoes.ts`, com teste.
