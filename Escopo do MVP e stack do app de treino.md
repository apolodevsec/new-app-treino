# Escopo do MVP e stack do app de treino

21 de dez. de 2026 · @Apoolo

## Resumo

Recomendação: um app mobile (Android e iOS) feito com Expo, React Native e TypeScript, testado com Jest e React Native Testing Library. O MVP é um caderno de treino pessoal: montar treinos, registrar séries durante o treino e ver o histórico, tudo salvo no próprio celular, sem login e sem servidor.

Os requisitos não funcionais estão numerados como **\[R1\]** a **\[R7\]** e são citados ao longo do documento.

## Requisitos

| # | Requisito |
| --- | --- |
| R1 | O app é para uso pessoal. Não atende academias nem personal trainers. |
| R2 | O foco é musculação (séries, repetições e carga). Cardio e corrida ficam fora. |
| R3 | Roda em celulares Android e iOS. |
| R4 | Funciona offline. Todos os dados, inclusive os do usuário, ficam só no aparelho, sem servidor. |
| R5 | É desenvolvido por uma pessoa, com TDD em toda regra de negócio. |
| R6 | O MVP cabe em cerca de 6 a 8 semanas de trabalho em tempo parcial. |
| R7 | É escrito em TypeScript. |

## Escopo do MVP

O MVP resolve uma coisa: registrar o treino de musculação no celular e comparar com a vez anterior.

### Dentro do MVP

1. **Criação de usuário local**: no primeiro uso, criar um perfil com nome, data de nascimento e altura, salvo só no aparelho, sem senha e sem servidor **\[R4\]**.
2. **Registro de peso**: registrar o peso corporal com data, ver a lista de registros e um gráfico simples da evolução.
3. **Catálogo de exercícios**: uma lista inicial (cerca de 50, por grupo muscular) e a opção de criar exercícios próprios.
4. **Fichas de treino**: criar, editar e apagar fichas (ex.: Treino A, B, C), cada uma com exercícios, séries e repetições-alvo.
5. **Sessão de treino**: iniciar uma ficha, marcar cada série com carga e repetições feitas, e finalizar.
6. **Referência da última vez**: ao registrar uma série, mostrar a carga e as repetições da sessão anterior do mesmo exercício.
7. **Histórico**: lista de sessões por data e, por exercício, a evolução da maior carga.
8. **Cronômetro de descanso** simples entre séries (primeiro a sair se faltar tempo, **\[R6\]**).

### Fora do MVP (fica para depois)

- Login com senha, contas online e sincronização na nuvem **\[R4\]**
- Recursos para personal trainer e alunos **\[R1\]**
- Cardio, corrida e GPS **\[R2\]**
- Medidas corporais além do peso (percentual de gordura, circunferências)
- Planos gerados automaticamente ou por IA
- Integração com Apple Saúde, Google Health Connect ou relógios
- Social, ranking e compartilhamento
- Vídeos e animações dos exercícios

## Requisitos funcionais detalhados

Cada requisito funcional (RF) tem regras de negócio (RN) que viram testes antes do código. As classes seguem três camadas: **entidades** (dados e validação, TypeScript puro), **serviços** (casos de uso, testados com repositórios falsos em memória) e **repositórios** (gravação no SQLite).

### Regras transversais

- RT01 Normalização de texto: todo nome (perfil, exercício, ficha) tem as pontas aparadas e os espaços internos repetidos reduzidos a um. Para comparar unicidade usa-se uma chave em minúsculas e sem acentos (Unicode NFD sem marcas). O nome exibido mantém o que o usuário digitou, já normalizado. Classe: `NormalizadorTexto`.
- RT02 Datas de calendário: nascimento e registro de peso são gravados como `YYYY-MM-DD` no calendário local do aparelho. “Hoje” é a data local do aparelho no momento da ação. Classe: `Relogio` (interface, com `RelogioSistema` e `RelogioFalso` para testes).
- RT03 Momentos: início e fim de sessão e horário de cada série são gravados em milissegundos UTC, mais o fuso local em minutos, para exibir a data certa depois de uma viagem. O app confia no relógio do aparelho e não tenta corrigi-lo; só evita valores impossíveis (duração negativa vira 0).
- RT04 Unidades: peso corporal e carga são gravados em gramas inteiras. A tela mostra kg com uma casa decimal. Isso permite oferecer libras depois sem mexer no histórico nem nos recordes.
- RT05 Erros de domínio: serviços não lançam exceções para erros de regra. Eles devolvem `Resultado<T>`, que é `{ ok: true, valor }` ou `{ ok: false, erro: ErroDominio }`, onde `ErroDominio` tem um `codigo` fixo (ex.: `PESO_FORA_DA_FAIXA`, `NOME_DUPLICADO`) e os dados do erro. A tela traduz o código numa mensagem por meio de `MensagensErro`. Exceções ficam para falhas inesperadas, como erro do banco.

### RF01 Criação de usuário local

- RN01: no primeiro uso, sem perfil salvo, o app abre direto na tela de criação de perfil.
- RN02: o nome é obrigatório e passa pela normalização de texto (RT01), ficando com 2 a 50 caracteres depois dela.
- RN03: a data de nascimento não pode estar no futuro, e a idade deve ficar entre 13 e 100 anos.
- RN04: a altura é opcional; se informada, fica entre 100 e 250 cm.
- RN05: o perfil fica só no aparelho, sem senha. Apagar o perfil apaga todos os dados ligados a ele, depois de uma confirmação.

Classes: `Usuario` (entidade), `UsuarioService` (criar, editar, apagar, `existePerfil()`), `UsuarioRepository` (interface) e `SqliteUsuarioRepository`.

### RF02 Registro de peso

- RN06: o peso é informado em kg, com uma casa decimal, entre 20,0 e 400,0 kg, e gravado em gramas inteiras (RT04).
- RN07: a data do registro é um dia do calendário local (RT02), não pode ser posterior a hoje, e o padrão é hoje.
- RN08: há no máximo um registro por dia. Registrar de novo no mesmo dia substitui o anterior.
- RN09: a lista mostra os registros do mais novo para o mais antigo, com a variação em kg em relação ao registro anterior.
- RN10: o gráfico só aparece com pelo menos 2 registros.

Classes: `RegistroPeso` (entidade), `PesoService` (registrar, listar, `variacao()`, `serieParaGrafico()`), `PesoRepository` e `SqlitePesoRepository`.

### RF03 Catálogo de exercícios

- RN11: o app vem com cerca de 50 exercícios padrão, cada um com um grupo muscular.
- RN12: o usuário pode criar exercícios próprios. O nome passa pela normalização (RT01), fica com 2 a 60 caracteres e é único pela chave de comparação de RT01 (ex.: “supino  reto” e “Supino Reto” são o mesmo).
- RN13: exercícios padrão não podem ser apagados. Um exercício próprio já usado em alguma sessão é arquivado, não apagado, para manter o histórico.

Classes: `Exercicio` (entidade), `GrupoMuscular` (enum), `ExercicioService`, `ExercicioRepository` e `SqliteExercicioRepository`.

### RF04 Fichas de treino

- RN14: a ficha precisa de nome e de pelo menos 1 exercício para ser salva.
- RN15: cada exercício da ficha tem de 1 a 10 séries-alvo e de 1 a 50 repetições-alvo.
- RN16: a ordem dos exercícios é definida pelo usuário e pode ser alterada.
- RN17: editar ou apagar uma ficha não muda sessões já registradas. A sessão guarda uma cópia do nome da ficha e dos nomes dos exercícios no momento em que começou, e o histórico mostra essa cópia.

Classes: `Ficha` (entidade), `ItemFicha` (exercício + séries e repetições-alvo), `FichaService`, `FichaRepository` e `SqliteFichaRepository`.

### RF05 Sessão de treino

- RN18: só existe uma sessão em andamento por vez. Se o app fechar, ela é retomada ao abrir.
- RN19: a sessão copia os exercícios da ficha no início (RN17).
- RN20: cada série registra carga de 0 a 500 kg (0 para peso corporal) e repetições de 0 a 100.
- RN21: uma sessão sem nenhuma série concluída não pode ser finalizada; pode ser descartada.
- RN22: ao finalizar, grava o volume total (soma de carga × repetições das séries concluídas) e a duração, que é o tempo de relógio entre o início e o fim, contando o tempo em segundo plano. Se a sessão ficar aberta mais de 6 horas, ao retomar o app pergunta se encerra no horário da última série concluída. Duração negativa por relógio alterado vira 0 (RT03).

Classes: `SessaoTreino` (entidade), `SerieExecutada` (entidade), `SessaoService` (iniciar, registrar série, finalizar, descartar), `CalculadoraVolume`, `SessaoRepository` e `SqliteSessaoRepository`.

### RF06 Referência da última vez

- RN23: para cada exercício, mostra as séries da última sessão finalizada que o incluiu, de qualquer ficha.
- RN24: sem sessão anterior, mostra “primeira vez”.

Classes: `HistoricoService` (`ultimaExecucao(exercicioId)`), usando `SessaoRepository`.

### RF07 Histórico

- RN25: lista as sessões finalizadas da mais nova para a mais antiga, com data, ficha, duração e volume.
- RN26: por exercício, a evolução usa a maior carga de cada sessão.
- RN27: um recorde pessoal é marcado só quando a maior carga é estritamente maior que todas as anteriores do exercício; igualar não é recorde. Contam apenas séries concluídas com carga acima de 0 e pelo menos 1 repetição. Arquivar um exercício não apaga seus recordes.

Classes: `HistoricoService` (`listarSessoes()`, `evolucaoCarga()`, `ehRecorde()`).

### RF08 Cronômetro de descanso

- RN28: inicia sozinho ao concluir uma série, com 90 segundos por padrão. Ele grava o horário de término, não um contador, então continua certo com a tela bloqueada ou o app em segundo plano.
- RN29: o tempo pode ser ajustado de 15 a 600 segundos, em passos de 15.
- RN30: ao terminar, o celular vibra com o app aberto (expo-haptics) ou mostra uma notificação local agendada se estiver em segundo plano (expo-notifications). O usuário pode pular o descanso.

Classes: `CronometroDescanso` (lógica do tempo, testada com relógio falso) e `ConfiguracaoService` (guarda o tempo padrão).

### RF09 Exportar e importar backup

- RN31: o usuário exporta todos os dados para um arquivo JSON versionado (`versaoFormato`) e o compartilha pelo menu do sistema.
- RN32: importar um backup substitui todos os dados atuais, depois de uma confirmação. Um arquivo inválido ou de versão desconhecida é recusado sem alterar nada.
- RN33: o app lembra de exportar quando o último backup tiver mais de 30 dias.

Classes: `BackupService` (`exportar()`, `importar()`), `FormatoBackup` (validação do JSON).

### Mapa das classes

| Camada | Classes | Testada com |
| --- | --- | --- |
| Entidades | `Usuario`, `RegistroPeso`, `Exercicio`, `GrupoMuscular`, `Ficha`, `ItemFicha`, `SessaoTreino`, `SerieExecutada` | Jest, sem dependências |
| Serviços | `UsuarioService`, `PesoService`, `ExercicioService`, `FichaService`, `SessaoService`, `HistoricoService`, `ConfiguracaoService`, `CalculadoraVolume`, `CronometroDescanso` | Jest, com repositórios em memória |
| Repositórios | Interfaces `*Repository` e implementações `Sqlite*Repository` | Jest com SQLite de teste, poucos testes |
| Telas | Uma tela por RF, que só chama os serviços | React Native Testing Library |

A camada de entidades e serviços também inclui `NormalizadorTexto`, `Relogio`, `Resultado`, `ErroDominio` e `BackupService`.

## Decisões técnicas

### Banco de dados

Um único arquivo SQLite, com `PRAGMA foreign_keys = ON` ao abrir. O MVP tem um único perfil, mas toda tabela de dados tem `usuario_id`, para permitir vários perfis depois sem migrar o histórico.

| Tabela | Colunas principais | Chaves e índices |
| --- | --- | --- |
| `usuario` | id, nome, data\_nascimento, altura\_cm, criado\_em | PK id |
| `registro_peso` | id, usuario\_id, data, peso\_g | FK usuario ON DELETE CASCADE; único (usuario\_id, data) |
| `exercicio` | id, usuario\_id (nulo nos padrão), nome, chave\_nome, grupo\_muscular, padrao, arquivado | único (usuario\_id, chave\_nome); FK usuario ON DELETE CASCADE |
| `ficha` | id, usuario\_id, nome, criado\_em | FK usuario ON DELETE CASCADE |
| `item_ficha` | id, ficha\_id, exercicio\_id, ordem, series\_alvo, reps\_alvo | FK ficha ON DELETE CASCADE; FK exercicio ON DELETE RESTRICT |
| `sessao` | id, usuario\_id, ficha\_id (nulo se apagada), nome\_ficha, inicio\_ms, fim\_ms, fuso\_min, volume\_g, status | FK usuario ON DELETE CASCADE; FK ficha ON DELETE SET NULL; índice (usuario\_id, inicio\_ms) |
| `serie_executada` | id, sessao\_id, exercicio\_id, nome\_exercicio, ordem, carga\_g, reps, concluida, momento\_ms | FK sessao ON DELETE CASCADE; índice (exercicio\_id, momento\_ms) |
| `configuracao` | chave, valor | PK chave |

Apagar o perfil (RN05) apaga tudo por `CASCADE`. Os exercícios padrão não pertencem a nenhum perfil e ficam.

### Migrações

As migrações são uma lista ordenada de passos SQL em TypeScript. Ao abrir, o app lê `PRAGMA user_version`, aplica em uma transação os passos que faltam e grava a nova versão. Cada migração tem teste: banco na versão anterior com dados, migra, confere os dados. Classe: `Migrador`.

### Catálogo inicial

Os exercícios padrão ficam num arquivo TypeScript estático, em português, com IDs fixos em texto (ex.: `supino-reto-barra`). A cada abertura, `SeedCatalogo` faz um upsert por ID: insere os novos e atualiza nome e grupo dos existentes, sem duplicar e sem tocar nos exercícios do usuário. Rodar duas vezes dá o mesmo resultado, e isso é testado.

`GrupoMuscular`: peito, costas, ombros, bíceps, tríceps, antebraço, abdômen, quadríceps, posteriores, glúteos, panturrilha, corpo inteiro.

### SQLite nos testes

O `expo-sqlite` só roda no celular, então os repositórios não usam ele direto. Eles usam uma interface `BancoDados` (`executar`, `consultar`, `transacao`) com duas implementações: `ExpoBancoDados` no app e `NodeBancoDados` com better-sqlite3 no Jest. Assim o SQL, as migrações e o seed rodam de verdade nos testes, num banco em memória. Serviços usam repositórios em memória e não tocam em banco. Vibração e notificações ficam atrás de uma interface `Alertas`, trocada por um falso nos testes.

### Telas e navegação

Navegação com Expo Router. Rotas: `/perfil/novo` (aberta se não houver perfil), abas `/treinos`, `/historico`, `/peso` e `/ajustes`, e as telas `/fichas/[id]`, `/sessao` e `/exercicios`. Toda tela que carrega dados trata quatro estados: carregando, vazio (com um texto e um botão de primeira ação), erro (com mensagem de `MensagensErro` e tentar de novo) e pronto. Cada estado tem teste de tela.

### Prioridade e qualidade

Se faltar tempo, os itens saem nesta ordem: cronômetro de descanso (RF08), gráfico de peso (RN10, fica só a lista), recordes (RN27), evolução de carga (RN26), lembrete de backup (RN33). Perfil, peso em lista, fichas, sessão, última vez, histórico em lista e exportação ficam sempre.

Metas de CI: cobertura de 90% nas entidades e serviços e de 70% no projeto inteiro, e o pipeline do GitHub Actions rodando em menos de 5 minutos. Os testes ponta a ponta com Maestro rodam antes de cada versão, não a cada push.

## Stack

A stack escolhida é Expo + React Native + TypeScript, porque gera Android e iOS com um só código e tem ferramentas de teste maduras e documentadas pela própria Expo ([guia de testes unitários da Expo](https://docs.expo.dev/develop/unit-testing/)).

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Plataforma | Mobile (Android e iOS) **\[R3\]** | O treino é registrado na academia, com o celular na mão. |
| Framework | Expo (SDK estável mais recente) + React Native | Um código para os dois sistemas; testa no celular pelo app Expo Go, sem Xcode no começo. |
| Linguagem | TypeScript | Os tipos pegam erros antes dos testes e documentam o modelo de dados. |
| Dados locais | SQLite no aparelho (expo-sqlite) **\[R4\]** | Funciona offline; dá para migrar para um backend depois. |
| Testes de lógica | Jest com o preset jest-expo | Recomendado pela Expo; roda em segundos, ideal para o ciclo do TDD. |
| Testes de tela | React Native Testing Library | Testa o que o usuário vê e toca, não detalhes internos. |
| Testes ponta a ponta | Maestro, só nos fluxos principais | Poucos testes lentos que confirmam o app inteiro funcionando. |
| Qualidade | ESLint, Prettier e GitHub Actions rodando os testes a cada push | Nenhum código entra sem os testes passarem. |

### Alternativas consideradas

- **Flutter (Dart)**: muito bom para TDD, com testes de unidade e de widget já embutidos. Descartado pelo requisito de TypeScript \[R**7\]**.
- **App web (PWA) com React, Vite e Vitest**: o mais simples de começar e de testar, mas pior para usar na academia (offline, tela bloqueada, atalho na tela inicial).
- **Nativo (Kotlin e Swift)**: dois códigos para manter; demais para uma pessoa só no MVP.

## Como o TDD entra no dia a dia

Cada funcionalidade do MVP nasce de um teste que falha, seguindo o ciclo vermelho, verde, refatorar descrito no artigo da IBM.

1. **Vermelho**: escrever um teste pequeno para o próximo comportamento e vê-lo falhar.
2. **Verde**: escrever só o código necessário para ele passar.
3. **Refatorar**: limpar o código e o teste com todos os testes passando.
4. **Commit** pequeno, e o GitHub Actions roda tudo de novo.

Para o TDD ficar rápido, as regras de negócio ficam em TypeScript puro, separadas das telas e do banco. Exemplos de regras que começam por teste: calcular o volume de uma sessão (séries × repetições × carga), achar a última carga usada num exercício e validar uma ficha sem exercícios, rejeitar peso corporal fora de uma faixa válida e validar os dados do perfil.

Proporção-alvo de testes: cerca de 70% de lógica (Jest), 25% de telas (Testing Library) e 5% ponta a ponta (Maestro, só nos fluxos “criar ficha” e “registrar treino”).

## Perguntas abertas

- [x] Plataforma: mobile com Expo (decidido em 21/12/2026)
- [ ] Perfis: um só no MVP, com `usuario_id` em todas as tabelas para permitir vários depois. Confirmar.
- [ ] Unidade: kg na tela, gramas no banco (RT04); libras ficam para depois. Confirmar.
- [ ] Lojas: o MVP é distribuído por build interno do EAS (APK e TestFlight), sem publicação nas lojas. Confirmar.

## Fontes

- [Unit testing with Jest, Expo Docs](https://docs.expo.dev/develop/unit-testing/), consultado em 21/12/2026
- Artigo “O que é desenvolvimento orientado por testes (TDD)?”, IBM (PDF anexado ao projeto)
