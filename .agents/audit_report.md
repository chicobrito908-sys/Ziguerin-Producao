# Relatório de Auditoria de Código - Ziguerin | Gestor de Plantões

Este relatório identifica pontos de complexidade desnecessária, falta de componentização e oportunidades de refatoração no projeto atual.

## 1. Componentes "Deus" (God Components)

### `UnifiedServiceList.tsx` (> 800 linhas)
Este é o componente mais crítico. Ele gerencia:
- Busca de dados do Firestore para serviços.
- Lógica de cálculo complexa (useMemo).
- Estado de formulário para criação/edição.
- Operações de CRUD (Adicionar, Editar, Excluir).
- Lógica de projeção de escala ("Projetar Escala").
- Exportação para PDF e WhatsApp.
- Renderização de múltiplas visualizações (Calendário e Lista).
- Modais de interface.

**Recomendação:**
- Extrair `ServiceFormModal.tsx`.
- Extrair `ServiceCalendarView.tsx` e `ServiceListView.tsx`.
- Criar hooks customizados como `useServiceCalculations.ts` e `useServiceActions.ts`.

### `WorkplaceManager.tsx` (~370 linhas)
Semelhante ao anterior, mistura lógica de banco de dados, gerenciamento de estado de formulário e renderização de lista/modal.

**Recomendação:**
- Extrair `WorkplaceFormModal.tsx`.
- Extrair `WorkplaceCard.tsx`.

## 2. Ineficiência em Consultas ao Banco de Dados

### `Financeiro.tsx`
O componente realiza um loop `for` que executa `getDocs` individualmente para os últimos 6 meses.
- Isso gera 6 requisições separadas ao Firestore toda vez que o componente é montado ou o usuário muda.
- **Impacto:** Maior latência e maior custo de leitura no Firebase.

**Recomendação:**
- Realizar uma única consulta com um filtro `where('service_date', '>=', data_seis_meses_atras)` e processar os dados no frontend.

## 3. Redundância de Dados (Prop Drilling vs Context/Redundant Fetching)

### Busca de `workplaces`
A coleção `workplaces` é buscada de forma independente em:
- `AppContent.tsx`
- `Layout.tsx`
- `Dashboard.tsx`
- `Financeiro.tsx`
- `WorkplaceManager.tsx`
- `UnifiedServiceList.tsx`

**Impacto:** Múltiplos listeners ativos para a mesma coleção, consumindo memória e conexões desnecessariamente.

**Recomendação:**
- Criar um `WorkplaceContext.tsx` para buscar os locais uma única vez e disponibilizá-los para toda a aplicação.

## 4. Lógica de Negócio Acoplada à UI

Muitos componentes contêm lógica de cálculo de valores (bruto, líquido, descontos) diretamente no corpo do componente ou em `useMemo` gigantes.

**Recomendação:**
- Centralizar as fórmulas de cálculo em um arquivo de utilitários (`/src/lib/financeUtils.ts`) para garantir consistência entre o Dashboard, Financeiro e Listas de Serviço.

## 5. Falta de Padronização em Modais

Cada componente implementa seu próprio modal usando `AnimatePresence` e `motion.div`.

**Recomendação:**
- Criar um componente base `Modal.tsx` reutilizável para garantir consistência visual e reduzir código duplicado.

---
**Conclusão:** O projeto está funcional, mas o crescimento rápido gerou componentes muito grandes que dificultam a manutenção e a implementação de novas funcionalidades sem introduzir bugs. A componentização e a centralização da busca de dados são os próximos passos ideais para a saúde técnica do app.
