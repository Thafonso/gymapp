import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppProviders } from '@/providers';
import { palette, typography } from '@/theme';

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.background },
          headerTintColor: palette.text,
          headerTitleStyle: typography.title3,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: palette.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="divisao/nova" options={{ title: 'Nova divisão' }} />
        <Stack.Screen name="divisao/[id]" options={{ title: 'Divisão' }} />
        <Stack.Screen name="exercicios/index" options={{ title: 'Exercícios' }} />
        <Stack.Screen name="exercicios/novo" options={{ title: 'Novo exercício' }} />
        <Stack.Screen
          name="selecionar-exercicio"
          options={{ title: 'Escolher exercício', presentation: 'modal' }}
        />
        <Stack.Screen name="sessao/ativo" options={{ title: 'Treino em andamento' }} />
        <Stack.Screen name="sessao/[id]" options={{ title: 'Treino' }} />
        <Stack.Screen name="exercicio/[id]" options={{ title: 'Exercício' }} />
        <Stack.Screen name="mapa" options={{ title: 'Mapa muscular' }} />
        <Stack.Screen name="historico" options={{ title: 'Histórico' }} />
      </Stack>
    </AppProviders>
  );
}
