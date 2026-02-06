# 🏢 Site Institucional - Frontend & Backend Completo

Sistema de site institucional público com backend minimalista em Supabase, projetado para produção real com foco em observabilidade e conversão via WhatsApp.

---

## 📁 Estrutura do Projeto

```
.
├── src/
│   ├── components/          # Componentes React
│   │   ├── Header.tsx       # Navegação principal
│   │   ├── Hero.tsx         # Seção hero com CTA principal
│   │   ├── Services.tsx     # Apresentação de serviços
│   │   ├── About.tsx        # Sobre a empresa
│   │   ├── Contact.tsx      # Informações de contato
│   │   └── Footer.tsx       # Rodapé com links
│   ├── lib/
│   │   ├── supabase.ts      # Cliente Supabase configurado
│   │   ├── analytics.ts     # Sistema de tracking de eventos
│   │   └── whatsapp.ts      # Utilitários de redirecionamento WhatsApp
│   ├── App.tsx              # Componente raiz
│   ├── main.tsx             # Entry point
│   └── index.css            # Estilos globais
├── BACKEND_ARCHITECTURE.md  # Documentação completa da arquitetura
├── SETUP.md                 # Guia de setup e deploy
├── DATABASE_QUERIES.md      # Queries SQL prontas para análise
└── README.md                # Este arquivo
```

---

## 🎯 Objetivo do Projeto

**Conversão via WhatsApp**: Site institucional público cujo principal objetivo é redirecionar visitantes para o WhatsApp da empresa.

**Backend Minimalista**: Infraestrutura enxuta focada em observabilidade, preparada para crescimento futuro sem complexidade desnecessária.

---

## ✨ Características Principais

### Frontend

- ✅ **React 18 + TypeScript**: Type-safe e moderno
- ✅ **Tailwind CSS**: Design responsivo e profissional
- ✅ **6 CTAs Estratégicos**: Distribuídos em Hero, Serviços, Sobre, Contato e Footer
- ✅ **Sem Coleta de Dados**: Totalmente público, sem formulários
- ✅ **Analytics Integrado**: Tracking automático de eventos
- ✅ **Performance**: Build otimizado com Vite

### Backend (Supabase + PostgreSQL)

- ✅ **Arquitetura Monolítica Simples**: Backend leve via Supabase Client
- ✅ **Row Level Security (RLS)**: Políticas restritivas de segurança
- ✅ **Sistema de Observabilidade**: Logs completos de eventos
- ✅ **Índices Otimizados**: Queries rápidas e eficientes
- ✅ **Pronto para Produção**: Testado e validado

---

## 📊 Banco de Dados

### Tabela: `app_events`

Armazena todos os eventos de interação do usuário para observabilidade.

**Schema**:
```sql
├── id (uuid, PK)
├── event_type (text) - page_view, cta_click, error, etc.
├── event_data (jsonb) - Dados adicionais flexíveis
├── user_agent (text) - Navegador/dispositivo
├── screen_resolution (text)
├── viewport_size (text)
├── referrer (text)
├── page_url (text)
└── created_at (timestamptz)
```

**Segurança (RLS)**:
- ✅ RLS Ativo
- ✅ Apenas INSERT permitido para público (anon)
- ✅ SELECT bloqueado (apenas admins via Dashboard)
- ✅ UPDATE/DELETE bloqueados (dados imutáveis)

---

## 🚀 Quick Start

### 1. Instalação

```bash
npm install
```

### 2. Configuração

O arquivo `.env` já está configurado. Verifique as credenciais:

```env
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 3. Configurar WhatsApp

Edite `src/lib/whatsapp.ts` com o número real:

```typescript
const WHATSAPP_NUMBER = '5511999999999' // Altere aqui
```

### 4. Rodar Localmente

```bash
npm run dev
```

Acesse: http://localhost:5173

### 5. Build de Produção

```bash
npm run build
```

---

## 📈 Eventos Rastreados

O sistema rastreia automaticamente:

| Evento | Descrição | Localização |
|--------|-----------|-------------|
| `page_view` | Visualização de página | Todas as páginas |
| `cta_click` | Click em CTA WhatsApp | 6 CTAs diferentes |
| `navigation_click` | Click na navegação | Menu principal |
| `service_click` | Click em serviço | Cards de serviços |
| `contact_method_click` | Click em método de contato | Seção de contato |
| `social_click` | Click em rede social | Footer |
| `error` | Erro JavaScript | Global |

---

## 📍 Pontos de Conversão (CTAs)

### 1. Hero - CTA Principal
**Texto**: "Fale Conosco no WhatsApp"
**Mensagem**: "Olá! Vim através do site institucional."
📍 `src/components/Hero.tsx:10`

### 2. Services - Orçamento
**Texto**: "Solicite um Orçamento"
**Mensagem**: "Olá! Gostaria de conhecer todos os seus serviços."
📍 `src/components/Services.tsx:46`

### 3. Services - Por Serviço
**Comportamento**: Click no card
**Mensagem**: "Olá! Gostaria de saber mais sobre: [Serviço]"
📍 `src/components/Services.tsx:31`

### 4. About
**Texto**: "Conheça Nossa História"
**Mensagem**: "Olá! Gostaria de saber mais sobre a empresa."
📍 `src/components/About.tsx:35`

### 5. Contact - Principal
**Texto**: "Abrir WhatsApp Agora"
**Mensagem**: "Olá! Gostaria de entrar em contato com vocês."
📍 `src/components/Contact.tsx:79`

### 6. Footer
**Texto**: "Fale Conosco"
**Mensagem**: "Olá! Entrei em contato através do rodapé do site."
📍 `src/components/Footer.tsx:16`

---

## 📊 Monitoramento

### Via Supabase Dashboard

1. Acesse: https://app.supabase.com
2. Table Editor → `app_events`
3. Visualize eventos em tempo real

### Queries Rápidas

```sql
-- Eventos recentes
SELECT * FROM app_events
ORDER BY created_at DESC
LIMIT 100;

-- CTAs mais clicados
SELECT
  event_data->>'location' as cta,
  COUNT(*) as clicks
FROM app_events
WHERE event_type = 'cta_click'
GROUP BY event_data->>'location'
ORDER BY clicks DESC;

-- Taxa de conversão
SELECT
  COUNT(*) FILTER (WHERE event_type = 'page_view') as views,
  COUNT(*) FILTER (WHERE event_type = 'cta_click') as clicks,
  ROUND(
    COUNT(*) FILTER (WHERE event_type = 'cta_click')::numeric /
    COUNT(*) FILTER (WHERE event_type = 'page_view') * 100,
    2
  ) as taxa_conversao_pct
FROM app_events
WHERE created_at > NOW() - INTERVAL '7 days';
```

**Mais queries**: Consulte `DATABASE_QUERIES.md`

---

## 🔒 Segurança

### Princípios Implementados

1. **Row Level Security (RLS) Ativo**
   - Todas as tabelas têm RLS habilitado
   - Políticas restritivas por padrão

2. **Apenas Operações Necessárias**
   - Público pode apenas INSERT eventos
   - SELECT/UPDATE/DELETE requerem autenticação

3. **Sem Dados Sensíveis**
   - Não há coleta de PII
   - Analytics público e anônimo

4. **Anon Key Segura**
   - Projetada para uso público
   - Limitada pelas políticas RLS

---

## 📖 Documentação Completa

- **BACKEND_ARCHITECTURE.md**: Arquitetura detalhada do sistema
- **SETUP.md**: Guia completo de setup e deploy
- **DATABASE_QUERIES.md**: 30+ queries SQL prontas
- **README.md**: Este arquivo (overview geral)

---

## 🛠️ Stack Tecnológico

### Frontend
- React 18.3.1
- TypeScript
- Vite 6.3.5
- Tailwind CSS 4.1.12
- Lucide React (ícones)

### Backend
- Supabase (PostgreSQL)
- Row Level Security (RLS)
- Supabase Client SDK

### Deploy
- Vercel / Netlify (recomendado)
- Ou servidor próprio (VPS)

---

## 📈 Roadmap

### ✅ Fase 1 - MVP (Concluído)
- Site institucional completo
- CTAs para WhatsApp
- Backend com observabilidade
- Pronto para produção

### 🔜 Fase 2 - Analytics Avançado
- Dashboard de métricas customizado
- Exportação de relatórios
- Segmentação de usuários

### 🔜 Fase 3 - Captura de Leads
- Formulário de contato
- Tabela `leads`
- Integração com CRM

### 🔜 Fase 4 - Portal do Cliente
- Autenticação de usuários
- Área administrativa
- Conteúdo protegido

---

## 🎓 Como Usar Esta Solução

### Para Desenvolvedores
1. Leia `BACKEND_ARCHITECTURE.md` primeiro
2. Execute o setup conforme `SETUP.md`
3. Use `DATABASE_QUERIES.md` para análises

### Para Product Managers
1. Monitore conversão via queries SQL
2. Analise CTAs mais efetivos
3. Tome decisões baseadas em dados

### Para DevOps
1. Configure deploy conforme `SETUP.md`
2. Configure alertas de erro
3. Monitore performance no Supabase Dashboard

---

## ✅ Validação de Produção

### Checklist Pré-Deploy

- [x] Schema do banco criado
- [x] RLS configurado e testado
- [x] Índices otimizados
- [x] Frontend integrado
- [x] Analytics funcionando
- [x] Build validado
- [ ] Número do WhatsApp atualizado (⚠️ FAZER ANTES DO DEPLOY)
- [ ] Domínio configurado
- [ ] HTTPS ativo

### Testes Recomendados

```bash
# 1. Build sem erros
npm run build
# ✅ Deve completar sem erros

# 2. Analytics funcionando
# Abra o site, clique nos CTAs, verifique eventos no Supabase

# 3. WhatsApp abrindo
# Teste todos os 6 CTAs
```

---

## 💡 Por Que Esta Arquitetura?

### Simplicidade
- Evita complexidade desnecessária
- Fácil de entender e manter
- Onboarding rápido

### Segurança
- RLS desde o início
- Dados protegidos por padrão
- Princípio do menor privilégio

### Observabilidade
- Todos os eventos logados
- Métricas de negócio disponíveis
- Debug facilitado

### Escalabilidade
- Arquitetura permite crescimento
- Não requer reescrita para escalar
- Foundation sólida

### Custo-Benefício
- Usa apenas recursos essenciais
- Plano gratuito Supabase suficiente para MVP
- Paga apenas pelo que usa

---

## 🤝 Suporte

### Documentação Oficial
- [Supabase Docs](https://supabase.com/docs)
- [React Docs](https://react.dev)
- [Tailwind Docs](https://tailwindcss.com)

### Recursos Úteis
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)

---

## 📝 Status do Projeto

**Status**: ✅ Pronto para Produção
**Versão**: 1.0.0
**Última Atualização**: 2026-02-06

---

## 📄 Licença

Este projeto utiliza componentes de [shadcn/ui](https://ui.shadcn.com/) sob [MIT license](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md).

Fotos de [Unsplash](https://unsplash.com) sob [Unsplash License](https://unsplash.com/license).

---

**Desenvolvido com foco em simplicidade, segurança e produção real.**