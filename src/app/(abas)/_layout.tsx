import { Tabs } from 'expo-router';

import { cores } from '@/ui/tema';

export default function AbasLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: cores.primaria }}>
      <Tabs.Screen name="treinos" options={{ title: 'Treinos' }} />
      <Tabs.Screen name="historico" options={{ title: 'Histórico' }} />
      <Tabs.Screen name="peso" options={{ title: 'Peso' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
