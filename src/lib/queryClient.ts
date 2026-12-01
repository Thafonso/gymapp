import { QueryClient } from '@tanstack/react-query';

/**
 * Cliente unico de dados remotos. Dados de treino mudam pouco durante
 * uma sessao, entao vale manter cache mais longo e evitar refetch agressivo
 * em rede movel.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 2,
        gcTime: 1000 * 60 * 30,
        retry: 2,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
