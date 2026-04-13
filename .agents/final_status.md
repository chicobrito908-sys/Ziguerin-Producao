# 🚀 Ziguerin | Gestor de Plantões - Arquitetura Final

Este documento resume a arquitetura atual do projeto após a grande refatoração das Fases 1 a 4. O objetivo foi eliminar o "monolito" de 800 linhas e centralizar a lógica de negócio.

## 🏗️ Estrutura de Módulos e Responsabilidades

### 1. Camada de Serviços (`src/services/`)
*   **`financeService.ts`**: O "Cérebro Financeiro". Contém todas as fórmulas de cálculo (lucro líquido, horas extras, gastos) e formatadores de moeda/tempo. Garante que o Dashboard e a Lista de Serviços mostrem números idênticos.

### 2. Camada de Contexto (`src/contexts/`)
*   **`WorkplaceContext.tsx`**: Gerencia o estado global dos locais de trabalho. Fornece a lista de locais, estado de carregamento e captura erros globais de conexão com o Firebase.
*   **`AuthContext.tsx`**: Gerencia a sessão do usuário via Firebase Auth.

### 3. Módulo de Serviços (`src/components/ServiceList/`)
Este módulo substituiu o antigo `UnifiedServiceList.tsx` e foi fatiado para respeitar o limite de 100 linhas:

*   **`ServiceContainer.tsx`**: O Maestro. Orquestra a sincronização em tempo real com o Firestore e decide qual visualização exibir (Lista, Calendário, Erro ou Vazio).
*   **`ServiceToolbar.tsx`**: Cabeçalho de ações (Novo, PDF, WhatsApp, Projeção) e troca de filtros.
*   **`ServiceTable.tsx`**: Visualização em Cards otimizada para leitura rápida.
*   **`ServiceCalendar.tsx`**: Visualização mensal interativa.
*   **`ServiceModal.tsx`**: Orquestrador do formulário de entrada, dividido em sub-seções:
    *   `sections/ShiftFields.tsx`: Datas e horários.
    *   `sections/FinancialFields.tsx`: Valores e gastos.
    *   `sections/OvertimeFields.tsx`: Lógica de horas extras.
*   **`hooks/useServiceActions.ts`**: Hook que encapsula o CRUD do Firebase e dispara exportações.
*   **`utils/reportUtils.ts`**: Lógica pura para geração de PDF e mensagens de WhatsApp.

### 4. Componentes de UI (`src/components/ui/`)
*   **`ErrorState.tsx`**: Tratamento visual de falhas de conexão.
*   **`EmptyState.tsx`**: Guia para o usuário quando não há dados registrados.

## 🔄 Fluxo de Dados

1.  **Entrada:** O usuário seleciona um local no menu lateral (`Layout.tsx` -> `WorkplaceContext`).
2.  **Orquestração:** O `ServiceContainer` recebe o local e inicia um listener do Firestore para a coleção `services`.
3.  **Processamento:** Os dados brutos do Firebase passam pelo `financeService.ts` para cálculos de lucro antes de serem exibidos.
4.  **Ações:** Quando o usuário salva um registro, o `ServiceModal` chama o `useServiceActions.ts`, que executa a escrita no Firebase e retorna uma Promise para fechar o modal.

## ✅ Estado de Conformidade
*   **Limites de Linhas:** Todos os arquivos novos e refatorados possuem menos de 100 linhas.
*   **Lint Check:** 100% aprovado (`tsc --noEmit`).
*   **UX:** Estados de Loading, Error e Empty implementados e validados.

---
**Data da Última Atualização:** 04 de Abril de 2026
**Status:** Fase 4 Concluída - Pronto para novas funcionalidades.
