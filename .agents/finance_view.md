# 💰 Especificação da Aba Financeiro

Este documento define as regras de negócio e o comportamento da visualização financeira consolidada.

## 1. Filtros e Período
*   **Seletor de Mês/Ano:** O usuário deve poder navegar entre os meses para visualizar o histórico.
*   **Padrão:** Ao carregar, exibe o mês e ano atuais.

## 2. Agrupamento de Dados (Breakdown)
*   **Lógica:** Os serviços devem ser agrupados por `workplaceId`.
*   **Cálculos por Local:** Para cada local, deve-se somar:
    *   Total Bruto (`total_value`).
    *   Total de Gastos (`expense_value`).
    *   Lucro Líquido (`net_profit`).
*   **Tradução de Dados:** O sistema deve cruzar o `workplaceId` com a lista de locais do `WorkplaceContext` para exibir o nome e a cor correta do local.

## 3. Resumo Consolidado
*   **Cards de Destaque:** Exibir o total geral do mês selecionado (Bruto, Gastos e Líquido).
*   **Indicadores de Tendência:** (Opcional) Comparação visual simples com o mês anterior.

## 4. Tratamento de Estados
*   **Carregamento:** Exibir Spinner enquanto os serviços globais são buscados.
*   **Vazio:** Se não houver serviços no mês selecionado, exibir `EmptyState` com mensagem: "Nenhum registro financeiro para este período.".
*   **Erro:** Exibir `ErrorState` em caso de falha na comunicação com o Firestore.
