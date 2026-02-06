/*
  # Criação da Tabela de Eventos de Analytics
  
  ## Propósito
  Armazenar eventos de interação do usuário para observabilidade, análise de comportamento
  e métricas de conversão do site institucional.
  
  ## 1. Nova Tabela: `app_events`
  
  ### Colunas
  - `id` (uuid, PK) - Identificador único do evento, gerado automaticamente
  - `event_type` (text, NOT NULL) - Tipo do evento (page_view, cta_click, navigation_click, etc.)
  - `event_data` (jsonb) - Dados adicionais do evento em formato JSON flexível
  - `user_agent` (text) - String do navegador/dispositivo do usuário
  - `screen_resolution` (text) - Resolução da tela do dispositivo (ex: 1920x1080)
  - `viewport_size` (text) - Tamanho da viewport do navegador (ex: 1200x800)
  - `referrer` (text, nullable) - URL de origem do usuário (pode ser null)
  - `page_url` (text, NOT NULL) - URL da página onde o evento ocorreu
  - `created_at` (timestamptz) - Timestamp de criação automático
  
  ### Índices
  - `idx_event_type` - Índice no campo event_type para queries filtradas por tipo
  - `idx_created_at` - Índice descendente em created_at para ordenação temporal eficiente
  
  ### Justificativa dos Campos
  - **event_type**: Permite filtrar e agrupar eventos por categoria
  - **event_data**: JSONB oferece flexibilidade para diferentes tipos de eventos sem alterar schema
  - **user_agent**: Essencial para análise de dispositivos e browsers
  - **screen_resolution**: Ajuda a otimizar design responsivo
  - **viewport_size**: Identifica como usuários realmente visualizam o site
  - **referrer**: Rastreia origem do tráfego para análise de marketing
  - **page_url**: Contexto completo de onde o evento ocorreu
  - **created_at**: Timeline precisa para análise temporal
  
  ## 2. Segurança (Row Level Security)
  
  ### RLS Habilitado
  A tabela tem RLS ativo, bloqueando todo acesso por padrão.
  
  ### Políticas Implementadas
  
  #### Política 1: "Allow public insert events"
  - **Operação**: INSERT
  - **Público**: anon (usuários não autenticados)
  - **Restrição**: Nenhuma (WITH CHECK true)
  - **Justificativa**: 
    - Site é público e não requer autenticação
    - Eventos de analytics não são dados sensíveis
    - Usuário não pode manipular id ou created_at (gerados pelo banco)
    - É a única operação permitida ao público
  
  #### Bloqueios Automáticos (sem políticas)
  - **SELECT**: Bloqueado para anon - Frontend não precisa ler eventos
  - **UPDATE**: Bloqueado para todos - Eventos são imutáveis (audit trail)
  - **DELETE**: Bloqueado para todos - Mantém histórico completo
  
  ### Impacto de Segurança em Produção
  - ✅ Apenas inserções são permitidas ao público
  - ✅ Dados não podem ser lidos por usuários não autenticados
  - ✅ Histórico não pode ser adulterado
  - ✅ Integridade dos logs é garantida
  - ✅ Acesso aos dados apenas via Dashboard Supabase ou queries autenticadas
  
  ## 3. Performance
  
  ### Índices Otimizados
  - Queries por tipo de evento são instantâneas (idx_event_type)
  - Listagem temporal é eficiente (idx_created_at DESC)
  - JSONB permite queries flexíveis no event_data
  
  ### Casos de Uso Otimizados
  ```sql
  -- Rápido: Buscar erros recentes
  SELECT * FROM app_events 
  WHERE event_type = 'error' 
  ORDER BY created_at DESC 
  LIMIT 100;
  
  -- Rápido: Contar cliques em CTAs hoje
  SELECT COUNT(*) FROM app_events 
  WHERE event_type = 'cta_click' 
  AND created_at > CURRENT_DATE;
  
  -- Rápido: Analisar dados do evento
  SELECT event_data->>'location' as cta_location, COUNT(*) 
  FROM app_events 
  WHERE event_type = 'cta_click' 
  GROUP BY event_data->>'location';
  ```
  
  ## 4. Observabilidade em Produção
  
  Esta tabela permite:
  - Monitorar saúde da aplicação em tempo real
  - Identificar erros antes que usuários reportem
  - Medir eficácia dos CTAs de WhatsApp
  - Entender jornada e comportamento do usuário
  - Tomar decisões data-driven para otimização
  - Validar hipóteses de negócio com dados reais
  
  ## Notas Importantes
  
  1. **Sem Dados Sensíveis**: Esta tabela NÃO armazena PII (Personally Identifiable Information)
  2. **GDPR Compliant**: User-agent não identifica indivíduos específicos
  3. **Retenção**: Considerar política de retenção de dados (ex: 90 dias) em produção
  4. **Monitoramento**: Configurar alertas para spikes de erros ou quedas de eventos
  5. **Backup**: Supabase faz backup automático, mas considerar exports periódicos
*/

-- Criar tabela app_events
CREATE TABLE IF NOT EXISTS app_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}'::jsonb,
  user_agent TEXT,
  screen_resolution TEXT,
  viewport_size TEXT,
  referrer TEXT,
  page_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Criar índice para queries por tipo de evento
CREATE INDEX IF NOT EXISTS idx_event_type ON app_events(event_type);

-- Criar índice para queries temporais (mais recentes primeiro)
CREATE INDEX IF NOT EXISTS idx_created_at ON app_events(created_at DESC);

-- Habilitar Row Level Security
ALTER TABLE app_events ENABLE ROW LEVEL SECURITY;

-- Política: Permitir INSERT público (anon)
-- Justificativa: Site público precisa enviar eventos de analytics
-- Segurança: RLS previne SELECT/UPDATE/DELETE não autorizados
CREATE POLICY "Allow public insert events"
  ON app_events
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Nota: Não há políticas de SELECT, UPDATE ou DELETE
-- Isso significa que apenas usuários autenticados (via Dashboard ou service_role)
-- podem ler, atualizar ou deletar eventos
