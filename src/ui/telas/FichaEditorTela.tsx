import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Exercicio } from '../../dominio/exercicio/Exercicio';
import { ExercicioService } from '../../dominio/exercicio/ExercicioService';
import { FichaDetalhada, moverItem } from '../../dominio/ficha/Ficha';
import { FichaService } from '../../dominio/ficha/FichaService';
import { EstadoCarregando, EstadoErro } from '../componentes/Estados';
import { Confirmar } from '../confirmar';
import { MensagensErro } from '../MensagensErro';
import { cores, espaco } from '../tema';
import { useCarregamento } from '../useCarregamento';

const SERIES_PADRAO = '3';
const REPS_PADRAO = '10';

interface Props {
  fichaService: FichaService;
  exercicioService: ExercicioService;
  /** null para criar uma ficha nova. */
  fichaId: string | null;
  confirmar: Confirmar;
  aoConcluir: () => void;
}

export function FichaEditorTela(props: Props) {
  if (props.fichaId === null) return <Formulario {...props} inicial={null} />;
  return <CarregarFicha {...props} fichaId={props.fichaId} />;
}

function CarregarFicha(props: Props & { fichaId: string }) {
  const { fichaService, fichaId } = props;
  const carregar = useCallback(() => fichaService.obter(fichaId), [fichaService, fichaId]);
  const { estado, tentarDeNovo } = useCarregamento(carregar);

  if (estado.tipo === 'carregando') return <EstadoCarregando />;
  if (estado.tipo === 'erro') {
    return <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />;
  }
  if (!estado.valor) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.vazio}>Ficha não encontrada.</Text>
      </View>
    );
  }
  return <Formulario {...props} inicial={estado.valor} />;
}

interface ItemRascunho {
  chave: number;
  exercicioId: string;
  nomeExercicio: string;
  series: string;
  reps: string;
}

function Formulario({
  fichaService,
  exercicioService,
  confirmar,
  aoConcluir,
  inicial,
}: Props & { inicial: FichaDetalhada | null }) {
  const proximaChave = useRef(0);
  const novaChave = () => proximaChave.current++;

  const [nome, setNome] = useState(inicial?.nome ?? '');
  const [itens, setItens] = useState<ItemRascunho[]>(() =>
    (inicial?.itens ?? []).map((i, indice) => ({
      chave: -1 - indice,
      exercicioId: i.exercicioId,
      nomeExercicio: i.nomeExercicio,
      series: String(i.seriesAlvo),
      reps: String(i.repsAlvo),
    })),
  );
  const [escolhendo, setEscolhendo] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  function alterar(chave: number, campo: 'series' | 'reps', valor: string) {
    setItens((atual) => atual.map((i) => (i.chave === chave ? { ...i, [campo]: valor } : i)));
  }

  function adicionar(e: Exercicio) {
    setItens((atual) => [
      ...atual,
      {
        chave: novaChave(),
        exercicioId: e.id,
        nomeExercicio: e.nome,
        series: SERIES_PADRAO,
        reps: REPS_PADRAO,
      },
    ]);
    setEscolhendo(false);
  }

  async function executar(acao: () => Promise<void>) {
    setSalvando(true);
    setMensagem(null);
    try {
      await acao();
    } catch {
      setMensagem(MensagensErro.falhaInesperada());
    } finally {
      setSalvando(false);
    }
  }

  const salvar = () =>
    executar(async () => {
      const r = await fichaService.salvar({
        id: inicial?.id,
        nome,
        itens: itens.map((i) => ({
          exercicioId: i.exercicioId,
          seriesAlvo: Number(i.series.trim() || Number.NaN),
          repsAlvo: Number(i.reps.trim() || Number.NaN),
        })),
      });
      if (r.ok) aoConcluir();
      else setMensagem(MensagensErro.traduzir(r.erro));
    });

  const apagar = async () => {
    if (!inicial) return;
    const ok = await confirmar(
      `Apagar “${inicial.nome}”?`,
      'Os treinos já registrados com esta ficha continuam no histórico.',
      'Apagar',
    );
    if (!ok) return;
    await executar(async () => {
      const r = await fichaService.apagar(inicial.id);
      if (r.ok) aoConcluir();
      else setMensagem(MensagensErro.traduzir(r.erro));
    });
  };

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={estilos.rotulo}>Nome</Text>
      <TextInput
        aria-label="Nome da ficha"
        style={estilos.entrada}
        value={nome}
        onChangeText={setNome}
        placeholder="Ex.: Treino A"
        maxLength={60}
      />

      <Text role="heading" style={estilos.titulo}>
        Exercícios
      </Text>
      {itens.length === 0 && (
        <Text style={estilos.ajuda}>Nenhum exercício ainda. Adicione pelo menos 1.</Text>
      )}
      {itens.map((item, indice) => (
        <View key={item.chave} style={estilos.item}>
          <Text style={estilos.nomeExercicio}>
            {indice + 1}. {item.nomeExercicio}
          </Text>
          <View style={estilos.linhaItem}>
            <Campo
              rotulo="Séries"
              acessivel={`Séries de ${item.nomeExercicio}`}
              valor={item.series}
              aoMudar={(v) => alterar(item.chave, 'series', v)}
            />
            <Text style={estilos.vezes}>×</Text>
            <Campo
              rotulo="Repetições"
              acessivel={`Repetições de ${item.nomeExercicio}`}
              valor={item.reps}
              aoMudar={(v) => alterar(item.chave, 'reps', v)}
            />
            <View style={estilos.acoesItem}>
              {indice > 0 && (
                <BotaoIcone
                  texto="↑"
                  rotulo={`Subir ${item.nomeExercicio}`}
                  onPress={() => setItens((a) => moverItem(a, indice, indice - 1))}
                />
              )}
              {indice < itens.length - 1 && (
                <BotaoIcone
                  texto="↓"
                  rotulo={`Descer ${item.nomeExercicio}`}
                  onPress={() => setItens((a) => moverItem(a, indice, indice + 1))}
                />
              )}
              <BotaoIcone
                texto="✕"
                rotulo={`Tirar ${item.nomeExercicio}`}
                onPress={() => setItens((a) => a.filter((i) => i.chave !== item.chave))}
              />
            </View>
          </View>
        </View>
      ))}

      {escolhendo ? (
        <EscolherExercicio
          exercicioService={exercicioService}
          aoEscolher={adicionar}
          aoCancelar={() => setEscolhendo(false)}
        />
      ) : (
        <Pressable
          role="button"
          aria-label="Adicionar exercício"
          onPress={() => setEscolhendo(true)}
          style={estilos.botaoSecundario}
        >
          <Text style={estilos.textoBotaoSecundario}>+ Adicionar exercício</Text>
        </Pressable>
      )}

      {mensagem && (
        <Text role="alert" style={estilos.erro}>
          {mensagem}
        </Text>
      )}

      <Pressable
        role="button"
        aria-label="Salvar ficha"
        aria-disabled={salvando}
        disabled={salvando}
        onPress={salvar}
        style={({ pressed }) => [estilos.botao, (pressed || salvando) && estilos.pressionado]}
      >
        <Text style={estilos.textoBotao}>Salvar ficha</Text>
      </Pressable>

      {inicial && (
        <Pressable
          role="button"
          aria-label="Apagar ficha"
          disabled={salvando}
          onPress={apagar}
          style={estilos.botaoPerigo}
        >
          <Text style={estilos.textoPerigo}>Apagar ficha</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

function EscolherExercicio({
  exercicioService,
  aoEscolher,
  aoCancelar,
}: {
  exercicioService: ExercicioService;
  aoEscolher: (e: Exercicio) => void;
  aoCancelar: () => void;
}) {
  const [busca, setBusca] = useState('');
  const carregar = useCallback(() => exercicioService.listar({ busca }), [exercicioService, busca]);
  const { estado, tentarDeNovo } = useCarregamento(carregar);

  return (
    <View style={estilos.seletor}>
      <TextInput
        aria-label="Buscar exercício para adicionar"
        style={estilos.entrada}
        value={busca}
        onChangeText={setBusca}
        placeholder="Buscar exercício"
        autoCorrect={false}
        autoFocus
      />
      {estado.tipo === 'carregando' && <EstadoCarregando />}
      {estado.tipo === 'erro' && (
        <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />
      )}
      {estado.tipo === 'pronto' && estado.valor.length === 0 && (
        <Text style={estilos.ajuda}>Nenhum exercício encontrado.</Text>
      )}
      {estado.tipo === 'pronto' &&
        estado.valor.slice(0, 30).map((e) => (
          <Pressable
            key={e.id}
            role="button"
            aria-label={`Adicionar ${e.nome}`}
            onPress={() => aoEscolher(e)}
            style={({ pressed }) => [estilos.opcao, pressed && estilos.pressionado]}
          >
            <Text style={estilos.textoOpcao}>{e.nome}</Text>
          </Pressable>
        ))}
      <Pressable role="button" aria-label="Fechar busca" onPress={aoCancelar} hitSlop={8}>
        <Text style={estilos.link}>Fechar</Text>
      </Pressable>
    </View>
  );
}

function Campo({
  rotulo,
  acessivel,
  valor,
  aoMudar,
}: {
  rotulo: string;
  acessivel: string;
  valor: string;
  aoMudar: (v: string) => void;
}) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotuloPequeno}>{rotulo}</Text>
      <TextInput
        aria-label={acessivel}
        style={estilos.entradaNumero}
        value={valor}
        onChangeText={(t) => aoMudar(t.replace(/\D/g, ''))}
        keyboardType="number-pad"
        maxLength={2}
        selectTextOnFocus
      />
    </View>
  );
}

function BotaoIcone({
  texto,
  rotulo,
  onPress,
}: {
  texto: string;
  rotulo: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="button"
      aria-label={rotulo}
      onPress={onPress}
      hitSlop={6}
      style={estilos.icone}
    >
      <Text style={estilos.textoIcone}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.m, gap: espaco.m, flexGrow: 1 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espaco.l },
  titulo: { fontSize: 18, fontWeight: '700', color: cores.texto, marginTop: espaco.s },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto },
  rotuloPequeno: { fontSize: 12, color: cores.textoSuave },
  entrada: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    paddingHorizontal: espaco.m,
    paddingVertical: espaco.s,
    fontSize: 16,
    color: cores.texto,
    backgroundColor: cores.fundoCampo,
  },
  entradaNumero: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    width: 56,
    paddingVertical: espaco.xs,
    fontSize: 17,
    textAlign: 'center',
    color: cores.texto,
    backgroundColor: cores.fundoCampo,
  },
  ajuda: { fontSize: 14, color: cores.textoSuave },
  vazio: { fontSize: 15, color: cores.textoSuave, textAlign: 'center' },
  item: {
    gap: espaco.s,
    padding: espaco.m,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
  },
  nomeExercicio: { fontSize: 16, fontWeight: '600', color: cores.texto },
  linhaItem: { flexDirection: 'row', alignItems: 'flex-end', gap: espaco.s },
  campo: { gap: 2 },
  vezes: { fontSize: 18, color: cores.textoSuave, paddingBottom: 6 },
  acoesItem: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: espaco.xs },
  icone: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoIcone: { fontSize: 16, color: cores.texto },
  seletor: {
    gap: espaco.s,
    padding: espaco.m,
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: 8,
  },
  opcao: {
    paddingVertical: espaco.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  textoOpcao: { fontSize: 15, color: cores.texto },
  link: { fontSize: 15, color: cores.primaria, fontWeight: '600', textAlign: 'right' },
  erro: { fontSize: 15, color: cores.erro },
  pressionado: { opacity: 0.7 },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.m,
    alignItems: 'center',
  },
  textoBotao: { color: cores.sobrePrimaria, fontSize: 16, fontWeight: '600' },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.s,
    alignItems: 'center',
  },
  textoBotaoSecundario: { color: cores.primaria, fontSize: 16, fontWeight: '600' },
  botaoPerigo: { paddingVertical: espaco.m, alignItems: 'center' },
  textoPerigo: { color: cores.erro, fontSize: 16, fontWeight: '600' },
});
