import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Exercicio, GRUPOS_MUSCULARES, GrupoMuscular } from '../../dominio/exercicio/Exercicio';
import { ExercicioService } from '../../dominio/exercicio/ExercicioService';
import { EstadoCarregando, EstadoErro } from '../componentes/Estados';
import { SeletorGrupo } from '../componentes/SeletorGrupo';
import { Confirmar } from '../confirmar';
import { MensagensErro } from '../MensagensErro';
import { ROTULO_GRUPO } from '../rotulos';
import { cores, espaco } from '../tema';
import { useCarregamento } from '../useCarregamento';

interface Props {
  exercicioService: ExercicioService;
  confirmar: Confirmar;
}

type Aviso = { tipo: 'info' | 'erro'; texto: string } | null;

export function ExerciciosTela({ exercicioService, confirmar }: Props) {
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular | null>(null);
  const [criando, setCriando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);

  const carregar = useCallback(
    () => exercicioService.listar({ busca, grupo: grupo ?? undefined }),
    [exercicioService, busca, grupo],
  );
  const { estado, tentarDeNovo, recarregar } = useCarregamento(carregar);

  async function remover(e: Exercicio) {
    setAviso(null);
    const ok = await confirmar(
      `Remover “${e.nome}”?`,
      'Se ele já foi usado em algum treino, fica arquivado para manter o histórico.',
      'Remover',
    );
    if (!ok) return;
    try {
      const r = await exercicioService.remover(e.id);
      if (r.ok) {
        setAviso({
          tipo: 'info',
          texto:
            r.valor === 'apagado'
              ? `“${e.nome}” foi apagado.`
              : `“${e.nome}” foi arquivado e continua no histórico.`,
        });
        recarregar();
      } else {
        setAviso({ tipo: 'erro', texto: MensagensErro.traduzir(r.erro) });
      }
    } catch {
      setAviso({ tipo: 'erro', texto: MensagensErro.falhaInesperada() });
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <TextInput
        aria-label="Buscar exercício"
        style={estilos.entrada}
        value={busca}
        onChangeText={setBusca}
        placeholder="Buscar exercício"
        autoCorrect={false}
      />
      <SeletorGrupo rotulo="Filtrar por grupo" valor={grupo} aoMudar={setGrupo} comTodos />

      {criando ? (
        <FormularioExercicio
          exercicioService={exercicioService}
          grupoInicial={grupo}
          aoCancelar={() => setCriando(false)}
          aoCriar={(e) => {
            setCriando(false);
            setAviso({ tipo: 'info', texto: `“${e.nome}” foi criado.` });
            recarregar();
          }}
        />
      ) : (
        <Pressable
          role="button"
          aria-label="Novo exercício"
          onPress={() => {
            setAviso(null);
            setCriando(true);
          }}
          style={estilos.botaoSecundario}
        >
          <Text style={estilos.textoBotaoSecundario}>+ Novo exercício</Text>
        </Pressable>
      )}

      {aviso && (
        <Text
          role={aviso.tipo === 'erro' ? 'alert' : undefined}
          style={aviso.tipo === 'erro' ? estilos.erro : estilos.info}
        >
          {aviso.texto}
        </Text>
      )}

      {estado.tipo === 'carregando' && <EstadoCarregando />}
      {estado.tipo === 'erro' && (
        <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />
      )}
      {estado.tipo === 'pronto' && estado.valor.length === 0 && (
        <Text style={estilos.vazio}>Nenhum exercício encontrado.</Text>
      )}
      {estado.tipo === 'pronto' &&
        GRUPOS_MUSCULARES.map((g) => {
          const doGrupo = estado.valor.filter((e) => e.grupo === g);
          if (doGrupo.length === 0) return null;
          return (
            <View key={g} style={estilos.secao}>
              <Text role="heading" style={estilos.tituloGrupo}>
                {ROTULO_GRUPO[g]}
              </Text>
              {doGrupo.map((e) => (
                <LinhaExercicio key={e.id} exercicio={e} aoRemover={() => remover(e)} />
              ))}
            </View>
          );
        })}
    </ScrollView>
  );
}

function LinhaExercicio({ exercicio, aoRemover }: { exercicio: Exercicio; aoRemover: () => void }) {
  return (
    <View style={estilos.linha}>
      <Text style={estilos.nome}>{exercicio.nome}</Text>
      {!exercicio.padrao && (
        <>
          <Text style={estilos.etiqueta}>Próprio</Text>
          <Pressable
            role="button"
            aria-label={`Remover ${exercicio.nome}`}
            onPress={aoRemover}
            hitSlop={8}
          >
            <Text style={estilos.remover}>Remover</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function FormularioExercicio({
  exercicioService,
  grupoInicial,
  aoCancelar,
  aoCriar,
}: {
  exercicioService: ExercicioService;
  grupoInicial: GrupoMuscular | null;
  aoCancelar: () => void;
  aoCriar: (e: Exercicio) => void;
}) {
  const [nome, setNome] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular | null>(grupoInicial);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    setSalvando(true);
    setMensagem(null);
    try {
      const r = await exercicioService.criar({ nome, grupo: grupo ?? '' });
      if (r.ok) aoCriar(r.valor);
      else setMensagem(MensagensErro.traduzir(r.erro));
    } catch {
      setMensagem(MensagensErro.falhaInesperada());
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={estilos.formulario}>
      <Text style={estilos.rotulo}>Nome</Text>
      <TextInput
        aria-label="Nome do exercício"
        style={estilos.entrada}
        value={nome}
        onChangeText={setNome}
        maxLength={80}
      />
      <Text style={estilos.rotulo}>Grupo muscular</Text>
      <SeletorGrupo rotulo="Grupo do novo exercício" valor={grupo} aoMudar={setGrupo} />
      {mensagem && (
        <Text role="alert" style={estilos.erro}>
          {mensagem}
        </Text>
      )}
      <View style={estilos.acoes}>
        <Pressable
          role="button"
          aria-label="Cancelar"
          onPress={aoCancelar}
          style={estilos.botaoSecundario}
        >
          <Text style={estilos.textoBotaoSecundario}>Cancelar</Text>
        </Pressable>
        <Pressable
          role="button"
          aria-label="Salvar exercício"
          aria-disabled={salvando}
          disabled={salvando}
          onPress={salvar}
          style={estilos.botao}
        >
          <Text style={estilos.textoBotao}>Salvar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.m, gap: espaco.m, flexGrow: 1 },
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
  formulario: {
    gap: espaco.s,
    padding: espaco.m,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
  },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto },
  acoes: { flexDirection: 'row', justifyContent: 'flex-end', gap: espaco.s },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.s,
    paddingHorizontal: espaco.l,
    alignItems: 'center',
  },
  textoBotao: { color: cores.sobrePrimaria, fontSize: 16, fontWeight: '600' },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.s,
    paddingHorizontal: espaco.l,
    alignItems: 'center',
  },
  textoBotaoSecundario: { color: cores.primaria, fontSize: 16, fontWeight: '600' },
  info: { fontSize: 15, color: cores.texto },
  erro: { fontSize: 15, color: cores.erro },
  vazio: { fontSize: 15, color: cores.textoSuave, textAlign: 'center', marginTop: espaco.l },
  secao: { gap: espaco.xs },
  tituloGrupo: { fontSize: 17, fontWeight: '700', color: cores.texto, marginTop: espaco.s },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.s,
    paddingVertical: espaco.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  nome: { flex: 1, fontSize: 15, color: cores.texto },
  etiqueta: {
    fontSize: 12,
    color: cores.textoSuave,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  remover: { fontSize: 14, color: cores.erro, fontWeight: '600' },
});
