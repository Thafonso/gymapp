# CLAUDE.md — Personal Fitness Intelligence

## 1. Visão geral do projeto

Desenvolver um aplicativo pessoal de treinamento físico para iPhone, com foco em acompanhamento de evolução muscular, progressão de cargas, consistência de treino e análise inteligente de recuperação física.

O aplicativo deverá funcionar como um personal trainer digital, permitindo que o usuário registre seus treinos, acompanhe sua evolução e utilize dados de uma pulseira Polar para entender sua recuperação e estimar seu desempenho nos próximos treinos.

O sistema deve possuir interface moderna, intuitiva, premium e visualmente refinada.

**Objetivo principal:** transformar dados de treinamento, sono e recuperação em informações úteis para melhorar a qualidade dos treinos e acompanhar a evolução física ao longo do tempo.

---

## 2. Stack tecnológica

### Aplicativo mobile
- React Native
- Expo
- TypeScript
- Expo Router
- Zustand para gerenciamento de estado
- TanStack Query para gerenciamento de dados remotos
- React Native Reanimated para animações
- React Native SVG para gráficos e ilustrações

### Backend
- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Pydantic
- Redis (opcional, para cache e tarefas assíncronas)

### Inteligência e análise
- Python
- Pandas
- NumPy
- Scikit-learn (quando houver dados suficientes)
- Modelos estatísticos para análise de tendências e estimativas de desempenho.

### Infraestrutura
- Docker
- API REST
- Autenticação segura
- Integração com serviços externos.

Priorizar desenvolvimento compatível com Windows, permitindo testar o aplicativo diretamente no iPhone por meio do Expo Go durante o desenvolvimento.

---

## 3. Funcionalidades principais

### 3.1 Dashboard principal

Criar um dashboard que apresente uma visão geral da evolução do usuário.

Indicadores:

- Dias consecutivos de treino.
- Total de treinos realizados.
- Frequência semanal.
- Volume total movimentado.
- Evolução das cargas.
- Grupos musculares mais treinados.
- Tempo médio de recuperação.
- Qualidade média do sono.
- Indicador de prontidão para treino.

O dashboard deve apresentar gráficos interativos e filtros por:

- Últimos 7 dias.
- Últimos 30 dias.
- Últimos 90 dias.
- Últimos 6 meses.
- Personalizado.

### 3.2 Controle de consistência

Implementar um sistema de acompanhamento de frequência.

Funcionalidades:

- Calendário de treinos.
- Histórico de atividades.
- Contagem de dias treinados.
- Sequência de dias de treino.
- Meta semanal de frequência.
- Percentual de cumprimento da meta.
- Comparação entre semanas.
- Histórico de períodos sem treinamento.

Importante: diferenciar dias consecutivos de calendário de sequências de dias planejados de treino. Descansar conforme o planejamento não deve ser tratado como falha de consistência.

### 3.3 Registro de treinos

Permitir que o usuário crie suas próprias divisões de treinamento.

Exemplos:

- Push / Pull / Legs.
- ABC.
- ABCD.
- ABCDE.
- Upper / Lower.
- Treino personalizado.

Cada treino deverá conter:

- Nome.
- Grupo muscular principal.
- Grupos musculares secundários.
- Lista de exercícios.
- Ordem dos exercícios.
- Número de séries.
- Repetições.
- Carga utilizada.
- Descanso entre séries.
- Observações.

Durante o treino, permitir registrar rapidamente:

- Peso utilizado.
- Repetições realizadas.
- Séries concluídas.
- Percepção subjetiva de esforço (RPE).
- Repetições em reserva (RIR).

O aplicativo deve apresentar automaticamente o último desempenho do usuário naquele exercício.

Exemplo:

Supino reto:
- Último treino: 30 kg de cada lado.
- Última execução: 10 / 10 / 8 repetições.
- Treino atual: permitir registrar novas cargas e repetições.
- Evolução: mostrar a diferença em relação ao treino anterior.

### 3.4 Progressão de carga

Implementar um módulo específico para acompanhar sobrecarga progressiva.

Para cada exercício, registrar:

- Histórico de cargas.
- Histórico de repetições.
- Volume por sessão.
- Volume acumulado.
- Melhor marca pessoal.
- Evolução percentual.
- Estimativa de 1RM.
- Frequência de execução.

Criar gráficos de progressão por exercício.

Exemplo:

Supino reto:
- Semana 1: 25 kg.
- Semana 2: 27,5 kg.
- Semana 3: 30 kg.
- Semana 4: 30 kg.
- Semana 5: 32,5 kg.

Permitir comparar períodos e identificar estagnação ou evolução.

Não considerar aumento de carga isoladamente como evolução: avaliar também repetições, volume e qualidade de execução quando disponíveis.

### 3.5 Mapa muscular interativo

Este é um dos principais diferenciais do aplicativo.

Criar uma representação visual do corpo humano, com ilustrações anatômicas de frente e de costas.

O aplicativo deve destacar visualmente os músculos que serão trabalhados no treino selecionado.

Exemplo:

Treino de peito e tríceps:

- Peitoral maior: destaque principal.
- Tríceps braquial: destaque secundário.
- Deltoide anterior: destaque secundário.

Treino de costas e bíceps:

- Latíssimo do dorso.
- Trapézio.
- Romboides.
- Bíceps braquial.
- Braquial.

Treino de pernas:

- Quadríceps.
- Posteriores de coxa.
- Glúteos.
- Panturrilhas.
- Adutores.

Requisitos visuais:

- Modelo anatômico masculino e opção de modelo feminino.
- Visualização frontal.
- Visualização posterior.
- Músculos individualmente identificáveis.
- Destaque dos músculos trabalhados.
- Diferenciação entre músculos primários e secundários.
- Legenda visual.
- Animações suaves ao selecionar grupos musculares.

O mapa deve ser construído com ilustrações vetoriais ou SVGs anatômicos de boa qualidade.

Não utilizar apenas uma silhueta genérica ou emojis.

O usuário também deverá conseguir selecionar um músculo e visualizar os exercícios relacionados a ele.

### 3.6 Integração com Polar

Implementar integração com o ecossistema Polar.

Investigar e utilizar a API oficial Polar AccessLink:

https://www.polar.com/accesslink-api/

A integração deverá permitir, conforme os dados disponibilizados pela conta e pelo dispositivo:

- Sincronização de atividades.
- Duração dos treinos.
- Frequência cardíaca.
- Frequência cardíaca média e máxima.
- Calorias estimadas.
- Dados de sono.
- Duração do sono.
- Indicadores de qualidade do sono.
- Dados de recuperação disponíveis.
- Histórico de atividades.

Implementar autenticação OAuth 2.0 conforme a documentação oficial.

Requisitos:

1. Criar fluxo de conexão com a conta Polar.
2. Solicitar autorização do usuário.
3. Armazenar tokens com segurança no backend.
4. Sincronizar dados periodicamente.
5. Evitar duplicação de atividades.
6. Registrar falhas de sincronização.
7. Permitir sincronização manual.
8. Exibir a data da última sincronização.

Importante: verificar quais informações são realmente disponibilizadas pela API e pelo dispositivo conectado. Não presumir que todos os indicadores de sono ou recuperação estejam disponíveis.

A integração deve respeitar os limites de requisições e os requisitos de acesso da Polar.

---

## 4. Inteligência de recuperação e projeção de desempenho

Este será o principal diferencial tecnológico do aplicativo.

Criar um módulo chamado:

**Performance Intelligence**

O objetivo é cruzar os dados históricos de treinamento com sono, frequência cardíaca e indicadores de recuperação para gerar estimativas sobre a prontidão e o possível desempenho do próximo treino.

### 4.1 Indicador de prontidão

Criar um indicador visual de prontidão para treinamento.

Exibir:

- Sono recente.
- Duração do sono.
- Qualidade do sono, quando disponível.
- Frequência cardíaca de repouso.
- Indicadores de recuperação disponíveis.
- Carga recente de treinamento.
- Histórico de esforço.
- Intervalo desde o último treino do grupo muscular.

Gerar uma classificação interpretável:

- Recuperação favorável.
- Recuperação moderada.
- Atenção à recuperação.

Não tratar o indicador como diagnóstico médico nem como autorização automática para treinar.

### 4.2 Projeção do próximo treino

O sistema deverá analisar:

- Última carga utilizada.
- Histórico de progressão.
- Repetições anteriores.
- Volume de treinamento.
- Frequência dos treinos.
- Sono recente.
- Dados de recuperação da Polar.
- Desempenho histórico em condições semelhantes.

Gerar uma estimativa de desempenho.

Exemplo:

**Próximo treino: Supino reto**

Último desempenho:
- 30 kg de cada lado.
- 10 repetições.
- 10 repetições.
- 8 repetições.

Análise:
- Progressão consistente nas últimas semanas.
- Sono abaixo da média pessoal.
- Recuperação moderada.

Projeção:
- Manter a carga atual pode ser uma opção.
- Avaliar o desempenho nas primeiras séries.
- Evitar recomendar aumento de carga automaticamente.

A projeção deverá incluir:
- Desempenho esperado.
- Grau de confiança.
- Fatores positivos.
- Fatores negativos.
- Justificativa da estimativa.

### 4.3 Aprendizado com histórico

Inicialmente, utilizar regras e análises estatísticas simples.

Conforme o usuário acumular dados, evoluir para modelos personalizados.

O modelo deverá aprender padrões individuais, por exemplo:

- Como o usuário costuma performar após noites de sono ruins.
- Como responde a diferentes intervalos de recuperação.
- Como evolui após períodos de descanso.
- Quais grupos musculares apresentam recuperação mais lenta.
- Como o volume semanal afeta o desempenho.

Não implementar machine learning complexo antes de existir uma quantidade adequada de dados.

As previsões devem ser apresentadas como estimativas, nunca como certezas.

---

## 5. Interface e identidade visual

O aplicativo deverá ter aparência premium, inspirado na experiência de aplicativos como Apple Fitness, WHOOP e interfaces modernas de saúde e performance.

Diretrizes:

- Interface minimalista.
- Dark mode como tema principal.
- Tipografia moderna.
- Cards com informações bem organizadas.
- Gráficos elegantes.
- Animações discretas.
- Navegação simples.
- Excelente experiência em telas pequenas.

Sugestão de paleta:

- Background: #0B0D12
- Surface: #151922
- Primary: #8B7CFF
- Success: #39D98A
- Warning: #FFB84D
- Danger: #FF6262
- Text: #F5F6FA
- Secondary text: #9299A8

### Navegação principal

Criar cinco áreas:

1. Home — Dashboard geral.
2. Treino — Divisões e execução dos exercícios.
3. Evolução — Progressão de cargas e gráficos.
4. Recuperação — Polar, sono e prontidão.
5. Perfil — Configurações, metas e integrações.

---

## 6. Modelo de dados

Criar entidades organizadas para:

### User
- id
- name
- email
- created_at

### WorkoutSplit
- id
- user_id
- name
- description

### Workout
- id
- user_id
- split_id
- date
- duration
- status
- notes

### Exercise
- id
- name
- description
- primary_muscles
- secondary_muscles
- equipment
- exercise_type

### WorkoutExercise
- id
- workout_id
- exercise_id
- position

### ExerciseSet
- id
- workout_exercise_id
- set_number
- weight
- repetitions
- rpe
- rir
- completed_at

### MuscleGroup
- id
- name
- anatomical_region

### PolarActivity
- id
- user_id
- external_activity_id
- start_time
- duration
- average_heart_rate
- max_heart_rate
- calories
- raw_data

### SleepRecord
- id
- user_id
- date
- duration
- sleep_score
- sleep_quality
- raw_data

### RecoveryRecord
- id
- user_id
- date
- resting_heart_rate
- recovery_score
- source
- raw_data

### PerformancePrediction
- id
- user_id
- exercise_id
- prediction_date
- expected_performance
- confidence
- explanation
- input_snapshot

Criar relacionamentos, índices e constraints adequados.

Dados de saúde devem ser tratados como informações pessoais sensíveis, com proteção apropriada.

---

## 7. Segurança e privacidade

- Utilizar HTTPS.
- Proteger endpoints.
- Não armazenar senhas em texto puro.
- Utilizar autenticação segura.
- Armazenar tokens Polar exclusivamente no backend.
- Proteger informações de saúde.
- Implementar exclusão de dados.
- Evitar exposição de informações pessoais nos logs.
- Permitir desconectar a conta Polar.
- Solicitar consentimento explícito para integração e análise dos dados.

Como o aplicativo é pessoal, priorizar uma arquitetura simples, segura e de fácil manutenção.

---

## 8. Fases de desenvolvimento

### Fase 1 — Fundação
- Configuração do React Native e Expo.
- Configuração do TypeScript.
- Estrutura de navegação.
- Design system.
- Telas iniciais.
- Banco de dados.

### Fase 2 — Sistema de treinamento
- Cadastro de exercícios.
- Criação de divisões.
- Registro de séries.
- Registro de cargas.
- Histórico de treinos.
- Contagem de consistência.

### Fase 3 — Dashboard e evolução
- Gráficos.
- Progressão de carga.
- Volume semanal.
- Recordes pessoais.
- Frequência de treinamento.
- Comparações históricas.

### Fase 4 — Mapa muscular
- Ilustrações anatômicas.
- Frente e costas.
- Associação entre exercícios e músculos.
- Destaques dinâmicos.
- Integração com a tela de treino.

### Fase 5 — Integração Polar
- OAuth.
- AccessLink API.
- Sincronização.
- Dados de sono.
- Frequência cardíaca.
- Histórico de atividades.
- desenvolver como módulo independente para que futuramente seja possível de trocar o dispositivo sem reescrever o sistema de recuperação

### Fase 6 — Performance Intelligence
- Indicador de prontidão.
- Análise de recuperação.
- Projeções de desempenho.
- Histórico de previsões.
- Personalização baseada nos dados coletados.

### Fase 7 — Refinamento
- Testes.
- Otimização.
- Animações.
- Tratamento de erros.
- Build para iOS.
- Instalação definitiva no iPhone.

---

## 9. Regras para o desenvolvimento com Claude Code

1. Antes de desenvolver, analisar a arquitetura e apresentar o plano de implementação.
2. Trabalhar em etapas pequenas e funcionais.
3. Não desenvolver todas as funcionalidades simultaneamente.
4. Manter separação entre componentes, serviços, hooks e regras de negócio.
5. Não misturar regras de negócio com componentes visuais.
6. Utilizar TypeScript com tipagem rigorosa.
7. Criar componentes reutilizáveis.
8. Criar testes para cálculos de volume, progressão e indicadores.
9. Não criar dados fictícios como se fossem dados reais.
10. Utilizar dados mockados apenas em ambientes de desenvolvimento.
11. Consultar documentação oficial antes de integrar APIs externas.
12. Não assumir que funcionalidades da Polar estão disponíveis sem verificar a documentação.
13. Manter o aplicativo funcional ao final de cada etapa.
14. Evitar dependências desnecessárias.
15. Priorizar performance, segurança e experiência mobile.

### Critério de conclusão

O aplicativo deverá permitir que o usuário:

- Registre seus treinos.
- Acompanhe a progressão de carga.
- Visualize seu histórico.
- Acompanhe a consistência.
- Veja os músculos trabalhados em cada treino.
- Sincronize dados da Polar.
- Visualize informações de sono e recuperação.
- Receba estimativas fundamentadas sobre o próximo treino.

**Resultado esperado:** um aplicativo pessoal de inteligência de treinamento, que acompanhe a evolução física do usuário e utilize seus próprios dados para melhorar a tomada de decisão sobre os treinos.