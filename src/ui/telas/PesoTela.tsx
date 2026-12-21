import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PesoService } from '../../dominio/peso/PesoService';
import { ItemListaPeso } from '../../dominio/peso/RegistroPeso';
import { EstadoCarregando, EstadoErro } from '../componentes/Estados';
import {
  dataBrParaIso,
  dataIsoParaBr,
  formatarKg,
  formatarVariacaoKg,
  mascararData,
  textoParaDecimal,
} from '../formatos';
import { GraficoPeso } from '../grafico/GraficoPeso';
import { MensagensErro } from '../MensagensErro';
import { cores, espaco } from '../tema';
import { useCarregamento } from '../useCarregamento';

export function PesoTela({ pesoService }: { pesoService: PesoService }) {
  const carregar = useCallback(async () => {
    const [itens, serie] = await Promise.all([
      pesoService.listar(),
      pesoService.serieParaGrafico(),
    ]);
    return { itens, serie };
  }, [pesoService]);
  const { estado, tentarDeNovo, recarregar } = useCarregamento(carregar);

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <FormularioPeso pesoService={pesoService} aoRegistrar={recarregar} />

      {estado.tipo === 'carregando' && <EstadoCarregando />}
      {estado.tipo === 'erro' && (
        <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />
      )}
      {estado.tipo === 'pronto' && estado.valor.itens.length === 0 && (
        <Text style={estilos.vazio}>Nenhum peso registrado ainda.</Text>
      )}
      {estado.tipo === 'pronto' && estado.valor.itens.length > 0 && (
        <>
          {estado.valor.serie && (
            <View style={estilos.secao}>
              <Text style={estilos.tituloSecao} role="heading">
                Evolução
              </Text>
              <GraficoPeso serie={estado.valor.serie} />
            </View>
          )}
          <View style={estilos.secao}>
            <Text style={estilos.tituloSecao} role="heading">
              Registros
            </Text>
            {estado.valor.itens.map((item) => (
              <LinhaPeso key={item.id} item={item} />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function FormularioPeso({
  pesoService,
  aoRegistrar,
}: {
  pesoService: PesoService;
  aoRegistrar: () => void;
}) {
  const [peso, setPeso] = useState('');
  const [data, setData] = useState(() => dataIsoParaBr(pesoService.hoje()));
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function registrar() {
    setSalvando(true);
    setMensagem(null);
    try {
      const r = await pesoService.registrar({
        pesoKg: textoParaDecimal(peso),
        data: dataBrParaIso(data),
      });
      if (r.ok) {
        setPeso('');
        setData(dataIsoParaBr(pesoService.hoje()));
        aoRegistrar();
      } else {
        setMensagem(MensagensErro.traduzir(r.erro));
      }
    } catch {
      setMensagem(MensagensErro.falhaInesperada());
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={estilos.secao}>
      <Text style={estilos.titulo} role="heading">
        Peso corporal
      </Text>
      <View style={estilos.linhaCampos}>
        <View style={estilos.campoPeso}>
          <Text style={estilos.rotulo}>Peso (kg)</Text>
          <TextInput
            aria-label="Peso em kg"
            style={estilos.entrada}
            value={peso}
            onChangeText={setPeso}
            placeholder="72,5"
            keyboardType="decimal-pad"
            maxLength={5}
          />
        </View>
        <View style={estilos.campoData}>
          <Text style={estilos.rotulo}>Data</Text>
          <TextInput
            aria-label="Data"
            style={estilos.entrada}
            value={data}
            onChangeText={(t) => setData(mascararData(t))}
            placeholder="DD/MM/AAAA"
            keyboardType="number-pad"
            maxLength={10}
          />
        </View>
      </View>
      <Text style={estilos.ajuda}>
        Um registro por dia: registrar de novo no mesmo dia substitui.
      </Text>
      {mensagem && (
        <Text role="alert" style={estilos.erro}>
          {mensagem}
        </Text>
      )}
      <Pressable
        role="button"
        aria-label="Registrar"
        aria-disabled={salvando}
        disabled={salvando}
        onPress={registrar}
        style={({ pressed }) => [estilos.botao, (pressed || salvando) && estilos.botaoPressionado]}
      >
        <Text style={estilos.textoBotao}>Registrar</Text>
      </Pressable>
    </View>
  );
}

function LinhaPeso({ item }: { item: ItemListaPeso }) {
  const data = dataIsoParaBr(item.data);
  const peso = `${formatarKg(item.pesoG)} kg`;
  const variacao = item.variacaoG === null ? null : formatarVariacaoKg(item.variacaoG);
  const rotulo = variacao
    ? `${data}, ${peso}, ${variacao} desde o registro anterior`
    : `${data}, ${peso}`;
  return (
    <View accessible aria-label={rotulo} style={estilos.linha}>
      <Text style={estilos.data}>{data}</Text>
      <Text style={estilos.peso}>{peso}</Text>
      <Text style={estilos.variacao}>{variacao ?? ''}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.m, gap: espaco.l, flexGrow: 1 },
  secao: { gap: espaco.s },
  titulo: { fontSize: 22, fontWeight: '700', color: cores.texto },
  tituloSecao: { fontSize: 17, fontWeight: '600', color: cores.texto },
  linhaCampos: { flexDirection: 'row', gap: espaco.m },
  campoPeso: { flex: 1, gap: espaco.xs },
  campoData: { flex: 1.4, gap: espaco.xs },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto },
  entrada: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    paddingHorizontal: espaco.m,
    paddingVertical: espaco.s,
    fontSize: 17,
    color: cores.texto,
    backgroundColor: cores.fundoCampo,
  },
  ajuda: { fontSize: 13, color: cores.textoSuave },
  erro: { color: cores.erro, fontSize: 15 },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.m,
    alignItems: 'center',
  },
  botaoPressionado: { opacity: 0.7 },
  textoBotao: { color: cores.sobrePrimaria, fontSize: 17, fontWeight: '600' },
  vazio: { fontSize: 15, color: cores.textoSuave, textAlign: 'center', marginTop: espaco.l },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: espaco.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  data: { flex: 1, fontSize: 15, color: cores.texto },
  peso: { flex: 1, fontSize: 15, fontWeight: '600', color: cores.texto, textAlign: 'right' },
  variacao: { flex: 1, fontSize: 14, color: cores.textoSuave, textAlign: 'right' },
});
