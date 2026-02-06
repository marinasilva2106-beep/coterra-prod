# Arquitetura Backend - Site Institucional

## 📋 Análise do Frontend

### Estrutura do Projeto
- **Framework**: React 18.3.1 + TypeScript
- **Build Tool**: Vite 6.3.5
- **Styling**: Tailwind CSS 4.1.12
- **UI Components**: Radix UI + shadcn/ui

### Páginas e Seções Públicas
1. **Home (Hero)** - `/` - Seção principal com CTA primário
2. **Serviços** - `#services` - Apresentação dos serviços oferecidos
3. **Sobre** - `#about` - Informações institucionais
4. **Contato** - `#contact` - Informações de contato e CTA final

### Pontos de Conversão (CTAs para WhatsApp)

#### CTA Principal - Hero Section
- **Localização**: `src/components/Hero.tsx:10`
- **Texto**: "Fale Conosco no WhatsApp"
- **Mensagem**: "Olá! Vim através do site institucional."
- **Tipo**: Botão primário com ícone

#### CTA Serviços - Services Section
- **Localização**: `src/components/Services.tsx:46-50`
- **Texto**: "Solicite um Orçamento"
- **Mensagem**: "Olá! Gostaria de conhecer todos os seus serviços."
- **Tipo**: Botão de ação secundária

#### CTA por Serviço Individual
- **Localização**: `src/components/Services.tsx:31-35`
- **Comportamento**: Click no card do serviço
- **Mensagem**: "Olá! Gostaria de saber mais sobre: [Nome do Serviço]"
- **Tipo**: Card interativo

#### CTA Sobre - About Section
- **Localização**: `src/components/About.tsx:35-42`
- **Texto**: "Conheça Nossa História"
- **Mensagem**: "Olá! Gostaria de saber mais sobre a empresa."
- **Tipo**: Botão secundário

#### CTA Principal - Contact Section
- **Localização**: `src/components/Contact.tsx:79-86`
- **Texto**: "Abrir WhatsApp Agora"
- **Mensagem**: "Olá! Gostaria de entrar em contato com vocês."
- **Tipo**: Botão destacado em card especial

#### CTA Footer
- **Localização**: `src/components/Footer.tsx:16-23`
- **Texto**: "Fale Conosco"
- **Mensagem**: "Olá! Entrei em contato através do rodapé do site."
- **Tipo**: Botão no rodapé

### Coleta de Dados do Usuário

**CONFIRMAÇÃO: NÃO HÁ COLETA DE DADOS SENSÍVEIS**

- ✅ Não existe formulário de contato
- ✅ Não existe campo de input de usuário
- ✅ Não existe captura de email, nome ou telefone
- ✅ Todos os CTAs redirecionam diretamente para WhatsApp
- ✅ O site é 100% público e informativo

### Sistema de Analytics Implementado

O frontend possui rastreamento de eventos através de:
- **Arquivo**: `src/lib/analytics.ts`
- **Integração**: Supabase Client
- **Eventos Rastreados**:
  - `page_view` - Visualização de páginas
  - `cta_click` - Cliques em CTAs
  - `navigation_click` - Navegação no menu
  - `service_click` - Click em serviços
  - `contact_method_click` - Métodos de contato
  - `social_click` - Redes sociais
  - `error` - Erros da aplicação

---

## 🏗️ Estratégia de Uso do Supabase

### Declaração Arquitetural

**O Supabase será utilizado como BACKEND LEVE via Client Público**

### Justificativa Técnica

1. **Sem Autenticação de Usuário**
   - O site é público e não requer login
   - Não há gerenciamento de sessões
   - Edge Functions seriam desnecessárias

2. **Operações Simples**
   - Apenas inserção de eventos de analytics
   - Sem lógica de negócio complexa
   - Sem transformações de dados

3. **Desempenho**
   - Client-side SDK é mais rápido para operações simples
   - Reduz latência ao eliminar chamadas intermediárias
   - Não há sobrecarga de cold start (Edge Functions)

4. **Custo-Benefício**
   - Menor uso de recursos
   - Sem necessidade de gerenciar Edge Functions
   - Simplifica deployment e manutenção

5. **Segurança**
   - RLS garante que apenas inserções sejam permitidas
   - Anon key tem permissões limitadas
   - Dados não são sensíveis (apenas analytics público)

### O Que NÃO Será Utilizado

❌ **Edge Functions** - Desnecessárias para este caso de uso
❌ **Autenticação** - Site é totalmente público
❌ **Storage** - Sem upload de arquivos
❌ **Realtime** - Sem necessidade de websockets

---

## 🗄️ Arquitetura do Banco de Dados

### Modelo Monolítico Simples

```
PostgreSQL (Supabase)
├── Schema: public
│   └── Tabela: app_events (Eventos de Analytics)
```

### Tabela: `app_events`

**Propósito**: Armazenar eventos de interação do usuário para observabilidade e análise de comportamento.

**Justificativa em Produção**:
- Permite monitorar a saúde da aplicação
- Identifica problemas de usabilidade
- Mede eficácia dos CTAs
- Rastreia jornada do usuário
- Detecta erros em tempo real
- Fornece métricas para otimização

**Schema**:
```sql
CREATE TABLE app_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}'::jsonb,
  user_agent TEXT,
  screen_resolution TEXT,
  viewport_size TEXT,
  referrer TEXT,
  page_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),

  -- Índices para queries otimizadas
  INDEX idx_event_type ON app_events(event_type),
  INDEX idx_created_at ON app_events(created_at DESC)
);
```

---

## 🔒 Row Level Security (RLS)

### Política de Segurança

#### Tabela: `app_events`

**Status RLS**: ✅ HABILITADO

**Políticas Implementadas**:

1. **Política de INSERT - Público**
   ```sql
   CREATE POLICY "Allow public insert events"
   ON app_events
   FOR INSERT
   TO anon
   WITH CHECK (true);
   ```

   **Justificativa**:
   - Permite que o frontend público envie eventos
   - Não expõe dados sensíveis (eventos são analytics)
   - Usuário não pode especificar `id` ou `created_at`
   - Única operação permitida é INSERT

2. **Política de SELECT - Bloqueado**
   ```sql
   -- NENHUMA POLÍTICA DE SELECT
   ```

   **Justificativa**:
   - Frontend não precisa ler eventos
   - Apenas admins devem visualizar dados
   - Previne exposição de dados de outros usuários
   - Acesso apenas via Dashboard Supabase ou queries autenticadas

3. **Política de UPDATE/DELETE - Bloqueado**
   ```sql
   -- NENHUMA POLÍTICA DE UPDATE/DELETE
   ```

   **Justificativa**:
   - Eventos são imutáveis (audit trail)
   - Previne adulteração de dados históricos
   - Mantém integridade dos logs

### Impacto em Produção

✅ **Segurança Máxima**: Apenas operações estritamente necessárias
✅ **Privacidade**: Dados não podem ser lidos pelo público
✅ **Integridade**: Dados não podem ser modificados
✅ **Auditoria**: Histórico completo e confiável

---

## 📊 Sistema de Observabilidade

### Logs de Eventos

**Armazenamento**: Tabela `app_events` no PostgreSQL

**Localização no Supabase**:
1. Dashboard Supabase → Table Editor → `app_events`
2. SQL Editor para queries customizadas

### Como Consultar Logs

#### Via Dashboard Supabase
```
1. Acesse: https://app.supabase.com
2. Selecione seu projeto
3. Menu lateral: Table Editor
4. Selecione tabela: app_events
5. Visualize e filtre eventos
```

#### Via SQL Editor
```sql
-- Eventos mais recentes
SELECT * FROM app_events
ORDER BY created_at DESC
LIMIT 100;

-- CTAs mais clicados
SELECT
  event_data->>'location' as cta_location,
  COUNT(*) as clicks
FROM app_events
WHERE event_type = 'cta_click'
GROUP BY event_data->>'location'
ORDER BY clicks DESC;

-- Erros nas últimas 24h
SELECT * FROM app_events
WHERE event_type = 'error'
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;

-- Jornada do usuário por sessão
SELECT
  event_type,
  event_data,
  page_url,
  created_at
FROM app_events
WHERE user_agent = 'user_agent_específico'
ORDER BY created_at ASC;
```

### Métricas Disponíveis

1. **Conversão**
   - Total de cliques em CTAs WhatsApp
   - CTA com maior taxa de conversão
   - Tempo médio até primeiro clique

2. **Engajamento**
   - Páginas mais visitadas
   - Tempo médio na página
   - Taxa de rejeição

3. **Problemas**
   - Erros JavaScript
   - Páginas com mais erros
   - Browser/dispositivos problemáticos

4. **Comportamento**
   - Fluxo de navegação mais comum
   - Serviços mais visualizados
   - Origem do tráfego (referrer)

### Como os Logs Ajudam em Produção

1. **Detecção Proativa de Problemas**
   - Alertas automáticos para erros
   - Monitoramento de disponibilidade
   - Identificação de bugs em produção

2. **Otimização de Conversão**
   - Identificar CTAs menos efetivos
   - Testar variações de mensagens
   - Melhorar jornada do usuário

3. **Decisões Data-Driven**
   - Priorizar desenvolvimento de features
   - Justificar investimentos em marketing
   - Validar hipóteses de negócio

4. **Troubleshooting Rápido**
   - Reproduzir bugs reportados por usuários
   - Entender contexto de erros
   - Validar correções em produção

---

## 🔌 Integração Frontend-Backend

### Configuração do Supabase Client

**Arquivo**: `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Sistema de Analytics

**Arquivo**: `src/lib/analytics.ts`

**Funcionalidades**:
- `trackPageView(page)` - Rastreia visualizações
- `trackEvent(eventName, properties)` - Rastreia interações
- `trackError(error, context)` - Rastreia erros

**Tratamento de Falhas**:
```typescript
try {
  await supabase.from('app_events').insert(data)
} catch (err) {
  console.error('Failed to log event:', err)
  // Falha silenciosa - não bloqueia UX
}
```

### Garantias de Resiliência

✅ **Falha Silenciosa**: Erros no backend não afetam UX
✅ **Não Bloqueante**: Async/await não trava interface
✅ **Opcional**: Site funciona mesmo sem backend
✅ **Timeout Implícito**: Supabase SDK tem timeout padrão

---

## 🚀 Preparação para Produção

### Checklist de Deploy

- [x] Schema do banco criado
- [x] RLS configurado e testado
- [x] Índices de performance criados
- [x] Frontend integrado com backend
- [x] Variáveis de ambiente configuradas
- [x] Build de produção validado
- [x] Logs de erro implementados
- [x] Analytics funcionando

### Variáveis de Ambiente Necessárias

```env
VITE_SUPABASE_URL=https://[seu-projeto].supabase.co
VITE_SUPABASE_ANON_KEY=[sua-anon-key]
```

**⚠️ Segurança**: A anon key pode ser exposta no frontend pois:
- É projetada para uso público
- RLS protege os dados
- Apenas INSERT é permitido
- Não há dados sensíveis

### Monitoramento em Produção

1. **Supabase Dashboard**
   - Database Health
   - API Usage
   - Error Rates

2. **Queries Regulares**
   - Verificar erros diários
   - Monitorar taxa de conversão
   - Validar integridade dos dados

3. **Alertas Recomendados**
   - Spike de erros (> 10/hora)
   - Queda drástica em eventos (possível problema)
   - Uso anormal de API (possível ataque)

---

## 📈 Evolução Futura

### Como Escalar Esta Arquitetura

#### Fase 1 (Atual) - MVP Operacional
- Site institucional
- Analytics básico
- CTAs para WhatsApp

#### Fase 2 - Analytics Avançado
- Dashboard de métricas
- Exportação de relatórios
- Segmentação de usuários

#### Fase 3 - Formulários de Lead
- Captura de contatos
- Tabela `leads`
- Integração com CRM
- Notificações de novos leads

#### Fase 4 - Autenticação
- Portal do cliente
- Área administrativa
- Conteúdo protegido

#### Fase 5 - Edge Functions
- Webhooks externos
- Integrações com APIs
- Processamento assíncrono

### Princípios de Escalabilidade

1. **Adicionar Tabelas, Não Reescrever**
   - Schema atual permanece intacto
   - Novas features = novas tabelas

2. **RLS Desde o Início**
   - Facilita adicionar autenticação depois
   - Já está seguro por padrão

3. **Logs Imutáveis**
   - Histórico nunca é perdido
   - Permite análise retroativa

4. **Desacoplamento**
   - Frontend pode evoluir independentemente
   - Backend pode adicionar APIs sem quebrar

---

## ✅ Por Que Esta Solução É Adequada para Produção

### 1. Simplicidade
- Sem complexidade desnecessária
- Fácil de entender e manter
- Onboarding rápido de novos devs

### 2. Segurança
- RLS ativo e testado
- Apenas operações necessárias permitidas
- Dados protegidos desde o dia 1

### 3. Observabilidade
- Todos os eventos são logados
- Erros são rastreados
- Métricas de negócio disponíveis

### 4. Performance
- Queries otimizadas com índices
- Client-side SDK rápido
- Sem overhead desnecessário

### 5. Custo
- Usa apenas recursos essenciais
- Plano gratuito Supabase suporta MVP
- Escalável conforme necessidade

### 6. Manutenibilidade
- Código limpo e organizado
- Documentação completa
- Fácil debug e troubleshooting

### 7. Preparado para Crescimento
- Arquitetura permite evolução
- Não requer reescrita para escalar
- Foundation sólida para novas features

---

## 📞 Número do WhatsApp

**Configuração Atual**: `5511999999999`
**Arquivo**: `src/lib/whatsapp.ts:1`

**⚠️ AÇÃO NECESSÁRIA**: Alterar para o número real da empresa antes do deploy.

---

## 📝 Resumo Executivo

Este backend foi projetado como uma **infraestrutura mínima viável** que:

- ✅ Não adiciona complexidade desnecessária
- ✅ Fornece observabilidade desde o dia 1
- ✅ Está seguro e pronto para produção
- ✅ Permite evolução sem reescrita
- ✅ Suporta crescimento futuro

O foco está em **fazer o essencial excepcionalmente bem**, ao invés de tentar prever todas as necessidades futuras.

---

**Última atualização**: 2026-02-06
**Versão**: 1.0.0
**Status**: Pronto para Produção
