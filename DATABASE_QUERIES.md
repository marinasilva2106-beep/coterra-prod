# 📊 Queries Úteis do Banco de Dados

Este documento contém queries SQL prontas para análise e monitoramento do site institucional.

---

## 🎯 Análise de Conversão

### Taxa de Conversão Geral

```sql
WITH page_views AS (
  SELECT COUNT(*) as total_views
  FROM app_events
  WHERE event_type = 'page_view'
  AND created_at > NOW() - INTERVAL '7 days'
),
cta_clicks AS (
  SELECT COUNT(*) as total_clicks
  FROM app_events
  WHERE event_type = 'cta_click'
  AND created_at > NOW() - INTERVAL '7 days'
)
SELECT
  total_views as visualizacoes,
  total_clicks as cliques_cta,
  ROUND((total_clicks::numeric / total_views * 100), 2) as taxa_conversao_pct
FROM page_views, cta_clicks;
```

### CTAs Mais Efetivos

```sql
SELECT
  event_data->>'location' as localizacao_cta,
  event_data->>'type' as tipo_cta,
  COUNT(*) as total_cliques,
  COUNT(DISTINCT user_agent) as usuarios_unicos
FROM app_events
WHERE event_type = 'cta_click'
AND created_at > NOW() - INTERVAL '7 days'
GROUP BY event_data->>'location', event_data->>'type'
ORDER BY total_cliques DESC;
```

### Conversão por Seção do Site

```sql
SELECT
  event_data->>'location' as secao,
  COUNT(*) as cliques,
  ROUND(
    COUNT(*)::numeric / SUM(COUNT(*)) OVER () * 100,
    2
  ) as percentual
FROM app_events
WHERE event_type = 'cta_click'
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY event_data->>'location'
ORDER BY cliques DESC;
```

---

## 🚦 Monitoramento de Tráfego

### Visitas por Dia (Última Semana)

```sql
SELECT
  DATE(created_at) as data,
  COUNT(*) as total_eventos,
  COUNT(DISTINCT user_agent) as visitantes_unicos
FROM app_events
WHERE event_type = 'page_view'
AND created_at > NOW() - INTERVAL '7 days'
GROUP BY DATE(created_at)
ORDER BY data DESC;
```

### Tráfego por Hora (Hoje)

```sql
SELECT
  EXTRACT(HOUR FROM created_at) as hora,
  COUNT(*) as eventos,
  COUNT(DISTINCT user_agent) as visitantes
FROM app_events
WHERE created_at > CURRENT_DATE
GROUP BY hora
ORDER BY hora;
```

### Picos de Tráfego

```sql
SELECT
  DATE_TRUNC('hour', created_at) as periodo,
  COUNT(*) as eventos,
  ROUND(AVG(COUNT(*)) OVER(), 0) as media_geral
FROM app_events
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY periodo
HAVING COUNT(*) > (SELECT AVG(cnt) * 2 FROM (
  SELECT COUNT(*) as cnt
  FROM app_events
  WHERE created_at > NOW() - INTERVAL '7 days'
  GROUP BY DATE_TRUNC('hour', created_at)
) sub)
ORDER BY periodo DESC;
```

---

## 📱 Análise de Dispositivos

### Distribuição por Tipo de Dispositivo

```sql
SELECT
  CASE
    WHEN user_agent LIKE '%Mobile%' OR user_agent LIKE '%Android%' THEN 'Mobile'
    WHEN user_agent LIKE '%iPad%' OR user_agent LIKE '%Tablet%' THEN 'Tablet'
    ELSE 'Desktop'
  END as tipo_dispositivo,
  COUNT(*) as sessoes,
  ROUND(COUNT(*)::numeric / SUM(COUNT(*)) OVER () * 100, 2) as percentual
FROM app_events
WHERE event_type = 'page_view'
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY tipo_dispositivo
ORDER BY sessoes DESC;
```

### Navegadores Mais Usados

```sql
SELECT
  CASE
    WHEN user_agent LIKE '%Chrome%' AND user_agent NOT LIKE '%Edge%' THEN 'Chrome'
    WHEN user_agent LIKE '%Safari%' AND user_agent NOT LIKE '%Chrome%' THEN 'Safari'
    WHEN user_agent LIKE '%Firefox%' THEN 'Firefox'
    WHEN user_agent LIKE '%Edge%' THEN 'Edge'
    ELSE 'Outro'
  END as navegador,
  COUNT(*) as usuarios,
  ROUND(COUNT(*)::numeric / SUM(COUNT(*)) OVER () * 100, 2) as percentual
FROM app_events
WHERE event_type = 'page_view'
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY navegador
ORDER BY usuarios DESC;
```

### Resoluções de Tela Mais Comuns

```sql
SELECT
  screen_resolution,
  COUNT(*) as usuarios,
  ROUND(COUNT(*)::numeric / SUM(COUNT(*)) OVER () * 100, 2) as percentual
FROM app_events
WHERE screen_resolution IS NOT NULL
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY screen_resolution
ORDER BY usuarios DESC
LIMIT 10;
```

---

## 🎨 Análise de Comportamento

### Jornada Típica do Usuário

```sql
WITH user_sessions AS (
  SELECT
    user_agent,
    event_type,
    event_data->>'location' as location,
    created_at,
    ROW_NUMBER() OVER (PARTITION BY user_agent ORDER BY created_at) as step_number
  FROM app_events
  WHERE created_at > NOW() - INTERVAL '24 hours'
)
SELECT
  step_number as passo,
  event_type as tipo_evento,
  location as localizacao,
  COUNT(*) as ocorrencias
FROM user_sessions
WHERE step_number <= 5
GROUP BY step_number, event_type, location
ORDER BY step_number, ocorrencias DESC;
```

### Tempo Médio até Primeiro Click

```sql
WITH first_view AS (
  SELECT
    user_agent,
    MIN(created_at) as primeira_visita
  FROM app_events
  WHERE event_type = 'page_view'
  AND created_at > NOW() - INTERVAL '7 days'
  GROUP BY user_agent
),
first_click AS (
  SELECT
    user_agent,
    MIN(created_at) as primeiro_click
  FROM app_events
  WHERE event_type = 'cta_click'
  AND created_at > NOW() - INTERVAL '7 days'
  GROUP BY user_agent
)
SELECT
  COUNT(*) as usuarios_que_clicaram,
  AVG(EXTRACT(EPOCH FROM (fc.primeiro_click - fv.primeira_visita))) as segundos_medio,
  PERCENTILE_CONT(0.5) WITHIN GROUP (
    ORDER BY EXTRACT(EPOCH FROM (fc.primeiro_click - fv.primeira_visita))
  ) as mediana_segundos
FROM first_view fv
JOIN first_click fc ON fv.user_agent = fc.user_agent
WHERE fc.primeiro_click > fv.primeira_visita;
```

### Serviços Mais Visualizados

```sql
SELECT
  event_data->>'service' as servico,
  COUNT(*) as visualizacoes,
  COUNT(DISTINCT user_agent) as usuarios_unicos
FROM app_events
WHERE event_type = 'service_click'
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY event_data->>'service'
ORDER BY visualizacoes DESC;
```

---

## 🔴 Monitoramento de Erros

### Erros Recentes (Últimas 24h)

```sql
SELECT
  created_at,
  event_data->>'error_message' as mensagem_erro,
  page_url,
  user_agent
FROM app_events
WHERE event_type = 'error'
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC
LIMIT 50;
```

### Erros Mais Frequentes

```sql
SELECT
  event_data->>'error_message' as erro,
  COUNT(*) as ocorrencias,
  COUNT(DISTINCT user_agent) as usuarios_afetados,
  MAX(created_at) as ultima_ocorrencia
FROM app_events
WHERE event_type = 'error'
AND created_at > NOW() - INTERVAL '7 days'
GROUP BY event_data->>'error_message'
ORDER BY ocorrencias DESC;
```

### Páginas com Mais Erros

```sql
SELECT
  page_url,
  COUNT(*) as total_erros,
  COUNT(DISTINCT event_data->>'error_message') as tipos_de_erro
FROM app_events
WHERE event_type = 'error'
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY page_url
ORDER BY total_erros DESC
LIMIT 10;
```

---

## 🌐 Análise de Origem

### Fontes de Tráfego

```sql
SELECT
  CASE
    WHEN referrer IS NULL OR referrer = '' THEN 'Direto'
    WHEN referrer LIKE '%google%' THEN 'Google'
    WHEN referrer LIKE '%facebook%' OR referrer LIKE '%fb.%' THEN 'Facebook'
    WHEN referrer LIKE '%instagram%' THEN 'Instagram'
    WHEN referrer LIKE '%linkedin%' THEN 'LinkedIn'
    ELSE 'Outro'
  END as origem,
  COUNT(*) as sessoes,
  ROUND(COUNT(*)::numeric / SUM(COUNT(*)) OVER () * 100, 2) as percentual
FROM app_events
WHERE event_type = 'page_view'
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY origem
ORDER BY sessoes DESC;
```

### URLs de Referência Completas

```sql
SELECT
  referrer as url_origem,
  COUNT(*) as acessos,
  COUNT(DISTINCT user_agent) as usuarios_unicos
FROM app_events
WHERE event_type = 'page_view'
AND referrer IS NOT NULL
AND referrer != ''
AND created_at > NOW() - INTERVAL '30 days'
GROUP BY referrer
ORDER BY acessos DESC
LIMIT 20;
```

---

## 📈 Relatórios Executivos

### Dashboard Executivo (KPIs Principais)

```sql
WITH periodo AS (
  SELECT NOW() - INTERVAL '30 days' as data_inicio
),
metricas AS (
  SELECT
    COUNT(*) FILTER (WHERE event_type = 'page_view') as total_visualizacoes,
    COUNT(DISTINCT user_agent) FILTER (WHERE event_type = 'page_view') as visitantes_unicos,
    COUNT(*) FILTER (WHERE event_type = 'cta_click') as total_cliques_cta,
    COUNT(*) FILTER (WHERE event_type = 'error') as total_erros
  FROM app_events, periodo
  WHERE created_at > periodo.data_inicio
)
SELECT
  total_visualizacoes as "Total de Visualizações",
  visitantes_unicos as "Visitantes Únicos",
  total_cliques_cta as "Cliques em CTAs",
  ROUND((total_cliques_cta::numeric / total_visualizacoes * 100), 2) as "Taxa de Conversão (%)",
  total_erros as "Erros Registrados",
  ROUND((total_erros::numeric / total_visualizacoes * 100), 4) as "Taxa de Erro (%)"
FROM metricas;
```

### Comparação Semanal

```sql
WITH semana_atual AS (
  SELECT
    COUNT(*) FILTER (WHERE event_type = 'page_view') as views,
    COUNT(*) FILTER (WHERE event_type = 'cta_click') as clicks
  FROM app_events
  WHERE created_at > NOW() - INTERVAL '7 days'
),
semana_anterior AS (
  SELECT
    COUNT(*) FILTER (WHERE event_type = 'page_view') as views,
    COUNT(*) FILTER (WHERE event_type = 'cta_click') as clicks
  FROM app_events
  WHERE created_at BETWEEN NOW() - INTERVAL '14 days' AND NOW() - INTERVAL '7 days'
)
SELECT
  sa.views as "Views Semana Atual",
  sp.views as "Views Semana Anterior",
  sa.views - sp.views as "Diferença Views",
  ROUND(((sa.views - sp.views)::numeric / sp.views * 100), 2) as "% Mudança Views",
  sa.clicks as "Clicks Semana Atual",
  sp.clicks as "Clicks Semana Anterior",
  sa.clicks - sp.clicks as "Diferença Clicks",
  ROUND(((sa.clicks - sp.clicks)::numeric / sp.clicks * 100), 2) as "% Mudança Clicks"
FROM semana_atual sa, semana_anterior sp;
```

---

## 🧹 Manutenção

### Limpar Eventos Antigos (> 90 dias)

```sql
-- ⚠️ USE COM CUIDADO - Esta query deleta dados permanentemente
-- Recomenda-se fazer backup antes

-- Preview: Ver quantos registros serão deletados
SELECT COUNT(*) as registros_a_deletar
FROM app_events
WHERE created_at < NOW() - INTERVAL '90 days';

-- Executar deleção (descomente para executar)
-- DELETE FROM app_events
-- WHERE created_at < NOW() - INTERVAL '90 days';
```

### Verificar Tamanho da Tabela

```sql
SELECT
  pg_size_pretty(pg_total_relation_size('app_events')) as tamanho_total,
  pg_size_pretty(pg_relation_size('app_events')) as tamanho_tabela,
  pg_size_pretty(pg_indexes_size('app_events')) as tamanho_indices,
  (SELECT COUNT(*) FROM app_events) as total_registros;
```

### Performance dos Índices

```sql
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan as usos_do_indice,
  idx_tup_read as tuplas_lidas,
  idx_tup_fetch as tuplas_retornadas
FROM pg_stat_user_indexes
WHERE tablename = 'app_events'
ORDER BY idx_scan DESC;
```

---

## 💡 Dicas de Uso

### Como Exportar Dados para CSV

No SQL Editor do Supabase:
1. Execute a query desejada
2. Clique no botão "Download CSV" no resultado
3. Abra no Excel/Google Sheets para análise

### Como Criar Views para Queries Frequentes

```sql
-- Exemplo: Criar view de conversão diária
CREATE OR REPLACE VIEW daily_conversion AS
SELECT
  DATE(created_at) as data,
  COUNT(*) FILTER (WHERE event_type = 'page_view') as views,
  COUNT(*) FILTER (WHERE event_type = 'cta_click') as clicks,
  ROUND(
    COUNT(*) FILTER (WHERE event_type = 'cta_click')::numeric /
    NULLIF(COUNT(*) FILTER (WHERE event_type = 'page_view'), 0) * 100,
    2
  ) as taxa_conversao
FROM app_events
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY data DESC;

-- Usar a view
SELECT * FROM daily_conversion;
```

### Como Configurar Alertas

Use a funcionalidade de **Database Webhooks** do Supabase:
1. Database → Webhooks
2. Create a new webhook
3. Escolha a tabela `app_events`
4. Configure condições (ex: `event_type = 'error'`)
5. Configure destino (URL para receber alerta)

---

**Última atualização**: 2026-02-06
