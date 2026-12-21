import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { UsuarioService } from '../../dominio/usuario/UsuarioService';
import { dataBrParaIso, mascararData, textoParaInteiroOuNulo } from '../formatos';
import { MensagensErro } from '../MensagensErro';
import { cores, espaco } from '../tema';

interface Props {
  usuarioService: UsuarioService;
  aoCriar: () => void;
}

export function PerfilNovoTela({ usuarioService, aoCriar }: Props) {
  const [nome, setNome] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [altura, setAltura] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function criar() {
    setSalvando(true);
    setMensagem(null);
    try {
      const r = await usuarioService.criar({
        nome,
        dataNascimento: dataBrParaIso(nascimento),
        alturaCm: textoParaInteiroOuNulo(altura),
      });
      if (r.ok) {
        aoCriar();
        return;
      }
      setMensagem(MensagensErro.traduzir(r.erro));
    } catch {
      setMensagem(MensagensErro.falhaInesperada());
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo} role="heading">
        Crie seu perfil
      </Text>
      <Text style={estilos.subtitulo}>Fica salvo só neste aparelho, sem senha e sem internet.</Text>

      <Campo rotulo="Nome">
        <TextInput
          aria-label="Nome"
          style={estilos.entrada}
          value={nome}
          onChangeText={setNome}
          autoCapitalize="words"
          maxLength={80}
        />
      </Campo>

      <Campo rotulo="Data de nascimento">
        <TextInput
          aria-label="Data de nascimento"
          style={estilos.entrada}
          value={nascimento}
          onChangeText={(t) => setNascimento(mascararData(t))}
          placeholder="DD/MM/AAAA"
          keyboardType="number-pad"
          maxLength={10}
        />
      </Campo>

      <Campo rotulo="Altura em cm (opcional)">
        <TextInput
          aria-label="Altura em cm (opcional)"
          style={estilos.entrada}
          value={altura}
          onChangeText={setAltura}
          keyboardType="number-pad"
          maxLength={3}
        />
      </Campo>

      {mensagem && (
        <Text role="alert" style={estilos.erro}>
          {mensagem}
        </Text>
      )}

      <Pressable
        role="button"
        aria-label="Criar perfil"
        aria-disabled={salvando}
        disabled={salvando}
        onPress={criar}
        style={({ pressed }) => [estilos.botao, (pressed || salvando) && estilos.botaoPressionado]}
      >
        <Text style={estilos.textoBotao}>Criar perfil</Text>
      </Pressable>
    </ScrollView>
  );
}

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.l, gap: espaco.m },
  titulo: { fontSize: 26, fontWeight: '700', color: cores.texto },
  subtitulo: { fontSize: 15, color: cores.textoSuave, marginBottom: espaco.s },
  campo: { gap: espaco.xs },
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
  erro: { color: cores.erro, fontSize: 15 },
  botao: {
    marginTop: espaco.s,
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.m,
    alignItems: 'center',
  },
  botaoPressionado: { opacity: 0.7 },
  textoBotao: { color: cores.sobrePrimaria, fontSize: 17, fontWeight: '600' },
});
