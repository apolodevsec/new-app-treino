import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { RelogioSistema } from '@/dominio/comum/Relogio';
import { ExpoBancoDados } from '@/infra/banco/ExpoBancoDados';
import { Inicializacao } from '@/ui/Inicializacao';

const abrirBanco = () => ExpoBancoDados.abrir();
const relogio = new RelogioSistema();

export default function RootLayout() {
  return (
    <Inicializacao abrirBanco={abrirBanco} relogio={relogio}>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(abas)" options={{ headerShown: false }} />
        <Stack.Screen
          name="perfil/novo"
          options={{ title: 'Novo perfil', headerBackVisible: false }}
        />
        <Stack.Screen name="exercicios" options={{ title: 'Exercícios' }} />
        <Stack.Screen name="fichas/[id]" options={{ title: 'Ficha' }} />
      </Stack>
    </Inicializacao>
  );
}
