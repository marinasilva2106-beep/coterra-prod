# 🚀 Setup e Deploy - Site Institucional

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase (gratuita)
- Acesso às credenciais do projeto Supabase

---

## 🏗️ Configuração do Supabase

### 1. Verificar Projeto Supabase

O projeto já está conectado ao Supabase. Verifique as credenciais em `.env`:

```env
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 2. Verificar Schema do Banco de Dados

O schema já foi aplicado via migration. Para confirmar:

1. Acesse o [Supabase Dashboard](https://app.supabase.com)
2. Selecione seu projeto
3. Navegue até **Table Editor**
4. Verifique se a tabela `app_events` existe

**Estrutura esperada**:
```
app_events
├── id (uuid, PK)
├── event_type (text)
├── event_data (jsonb)
├── user_agent (text)
├── screen_resolution (text)
├── viewport_size (text)
├── referrer (text)
├── page_url (text)
└── created_at (timestamptz)
```

### 3. Verificar Row Level Security (RLS)

No **SQL Editor**, execute:

```sql
-- Verificar se RLS está ativo
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename = 'app_events';

-- Deve retornar: rowsecurity = true

-- Verificar políticas ativas
SELECT * FROM pg_policies
WHERE tablename = 'app_events';

-- Deve retornar: "Allow public insert events" com cmd = 'INSERT'
```

**✅ Status esperado**: RLS ativo, apenas INSERT permitido para anon.

---

## 💻 Instalação Local

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

O arquivo `.env` já existe. **IMPORTANTE**: Antes do deploy em produção, atualize:

```env
# .env
VITE_SUPABASE_URL=https://[SEU-PROJETO].supabase.co
VITE_SUPABASE_ANON_KEY=[SUA-ANON-KEY]
```

### 3. Configurar Número do WhatsApp

Edite `src/lib/whatsapp.ts`:

```typescript
// ANTES (exemplo)
const WHATSAPP_NUMBER = '5511999999999'

// DEPOIS (número real)
const WHATSAPP_NUMBER = '5511987654321' // Formato: 55 + DDD + número
```

**Formato correto**: `55` (país) + `11` (DDD) + `987654321` (número)

### 4. Executar em Desenvolvimento

```bash
npm run dev
```

Acesse: `http://localhost:5173`

### 5. Testar Analytics

1. Abra o site no navegador
2. Interaja com os CTAs
3. Verifique se eventos foram registrados:

```sql
-- No SQL Editor do Supabase
SELECT * FROM app_events
ORDER BY created_at DESC
LIMIT 10;
```

**✅ Esperado**: Deve haver registros de `page_view`, `cta_click`, etc.

---

## 🏭 Build de Produção

### 1. Executar Build

```bash
npm run build
```

**✅ Output esperado**:
```
✓ dist/index.html
✓ dist/assets/index-[hash].css
✓ dist/assets/index-[hash].js
```

### 2. Preview Local

```bash
npx vite preview
```

Testa o build de produção localmente em `http://localhost:4173`

---

## 🌐 Deploy em Produção

### Opção 1: Vercel (Recomendado)

1. Instale a CLI do Vercel:
```bash
npm i -g vercel
```

2. Execute o deploy:
```bash
vercel
```

3. Configure as variáveis de ambiente no dashboard Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Opção 2: Netlify

1. Instale a CLI do Netlify:
```bash
npm i -g netlify-cli
```

2. Execute o deploy:
```bash
netlify deploy --prod
```

3. Configure variáveis de ambiente no dashboard Netlify.

### Opção 3: Servidor Próprio (VPS)

1. Build da aplicação:
```bash
npm run build
```

2. Copie o diretório `dist/` para seu servidor

3. Configure servidor web (Nginx/Apache):

**Nginx exemplo**:
```nginx
server {
    listen 80;
    server_name seudominio.com;
    root /var/www/site/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 🔒 Checklist de Segurança Pré-Deploy

- [ ] Número do WhatsApp atualizado para o real
- [ ] Variáveis de ambiente configuradas corretamente
- [ ] RLS verificado e ativo na tabela `app_events`
- [ ] Apenas INSERT permitido para usuários anon
- [ ] Build de produção testado localmente
- [ ] Analytics funcionando (eventos sendo registrados)
- [ ] Logs de erro configurados

---

## 📊 Monitoramento Pós-Deploy

### 1. Verificar Eventos em Tempo Real

No Supabase Dashboard:
1. Table Editor → `app_events`
2. Clique no botão "Refresh" para atualizar
3. Verifique se novos eventos estão chegando

### 2. Queries Úteis de Monitoramento

```sql
-- CTAs mais clicados
SELECT
  event_data->>'location' as cta_location,
  event_data->>'type' as cta_type,
  COUNT(*) as total_clicks
FROM app_events
WHERE event_type = 'cta_click'
AND created_at > NOW() - INTERVAL '7 days'
GROUP BY event_data->>'location', event_data->>'type'
ORDER BY total_clicks DESC;

-- Erros nas últimas 24h
SELECT
  event_data->>'error_message' as error,
  page_url,
  COUNT(*) as occurrences
FROM app_events
WHERE event_type = 'error'
AND created_at > NOW() - INTERVAL '24 hours'
GROUP BY event_data->>'error_message', page_url
ORDER BY occurrences DESC;

-- Tráfego por hora (hoje)
SELECT
  DATE_TRUNC('hour', created_at) as hour,
  COUNT(*) as events
FROM app_events
WHERE created_at > CURRENT_DATE
GROUP BY hour
ORDER BY hour DESC;

-- Dispositivos mais usados
SELECT
  CASE
    WHEN user_agent LIKE '%Mobile%' THEN 'Mobile'
    WHEN user_agent LIKE '%Tablet%' THEN 'Tablet'
    ELSE 'Desktop'
  END as device_type,
  COUNT(*) as sessions
FROM app_events
WHERE event_type = 'page_view'
AND created_at > NOW() - INTERVAL '7 days'
GROUP BY device_type
ORDER BY sessions DESC;
```

### 3. Alertas Recomendados

Configure alertas para:
- **Spike de erros**: > 10 erros/hora
- **Queda de tráfego**: < 5 eventos/hora (se normalmente > 50)
- **Taxa de conversão baixa**: < 1% de cliques em CTAs

---

## 🐛 Troubleshooting

### Problema: Eventos não estão sendo registrados

**Diagnóstico**:
```sql
-- Verificar se RLS está permitindo INSERT
SELECT * FROM pg_policies WHERE tablename = 'app_events';
```

**Solução**:
Se a política não existir, execute:
```sql
CREATE POLICY "Allow public insert events"
  ON app_events
  FOR INSERT
  TO anon
  WITH CHECK (true);
```

### Problema: Build falha

**Erro comum**: `Cannot find module '@supabase/supabase-js'`

**Solução**:
```bash
npm install @supabase/supabase-js
npm run build
```

### Problema: WhatsApp não abre

**Diagnóstico**:
1. Verifique o console do navegador
2. Confirme o número em `src/lib/whatsapp.ts`

**Formato correto**: `5511987654321` (sem espaços, parênteses ou hífens)

### Problema: Variáveis de ambiente não carregam

**Solução para Vite**:
1. Variáveis DEVEM começar com `VITE_`
2. Reinicie o servidor após mudar `.env`
3. No build, variáveis são "baked in" - rebuild se mudarem

---

## 📈 Próximos Passos (Roadmap)

### Curto Prazo
- [ ] Configurar domínio personalizado
- [ ] Adicionar Google Analytics (opcional)
- [ ] Configurar certificado SSL (HTTPS)
- [ ] Testar em dispositivos móveis reais

### Médio Prazo
- [ ] Dashboard de métricas personalizado
- [ ] Exportação de relatórios CSV
- [ ] A/B testing de mensagens de CTA
- [ ] Integração com CRM

### Longo Prazo
- [ ] Formulário de captura de leads
- [ ] Chatbot integrado
- [ ] Portal do cliente
- [ ] Área administrativa

---

## 📞 Suporte

### Documentação Oficial
- [Supabase Docs](https://supabase.com/docs)
- [Vite Docs](https://vitejs.dev)
- [React Docs](https://react.dev)

### Recursos Úteis
- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Vite Env Variables](https://vitejs.dev/guide/env-and-mode.html)
- [WhatsApp API Docs](https://faq.whatsapp.com/general/chats/how-to-use-click-to-chat)

---

## ✅ Validação Final

Execute este checklist antes de considerar o deploy completo:

```bash
# 1. Build sem erros
npm run build
# ✅ Deve completar sem erros

# 2. Preview funcional
npx vite preview
# ✅ Site deve abrir em localhost:4173

# 3. WhatsApp abre corretamente
# ✅ Clicar em qualquer CTA deve abrir WhatsApp

# 4. Analytics funcionando
# ✅ Eventos devem aparecer na tabela app_events
```

**SQL de validação**:
```sql
-- Deve retornar eventos recentes
SELECT
  event_type,
  COUNT(*) as total,
  MAX(created_at) as last_event
FROM app_events
GROUP BY event_type
ORDER BY last_event DESC;
```

---

**Status do Projeto**: ✅ Pronto para Produção
**Última atualização**: 2026-02-06
**Versão**: 1.0.0
