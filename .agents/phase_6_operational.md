# 🚀 Fase 6: Excelência Operacional - Ziguerin | Gestor de Plantões

Este documento define as melhorias para tornar o sistema mais flexível e realista em relação ao fluxo financeiro e operacional.

## 1. Status de Confirmação de Serviço
*   **Campo:** Adicionar `status: 'pendente' | 'confirmado'` ao modelo `ServiceRecord`.
*   **Lógica Financeira:**
    *   **Lucro Líquido:** Soma apenas serviços com `status == 'confirmado'`.
    *   **Projeção de Ganhos:** Nova métrica que soma o `net_profit` de serviços com `status == 'pendente'`.
*   **Interface:**
    *   Cards de serviço ganham um botão de ação rápida "Confirmar" se estiverem pendentes.
    *   Indicador visual claro (badge) para diferenciar os estados.

## 2. Flexibilização de Locais (Workplace)
*   **Remoção de Regras Fixas:** O sistema não deve mais impor comportamentos baseados em nomes específicos (como "Supri").
*   **Campos Livres:** `WorkplaceModal.tsx` deve permitir entrada livre para Nome e Instituição.
*   **Configuração Padrão:** O valor base e auxílio almoço definidos no local servem apenas como sugestão inicial para novos serviços.

## 3. Tipos de Turno no Serviço
*   **Campo:** `shift_category: 'ordinario' | 'extra'`.
*   **Comportamento do Formulário:**
    *   **Ordinário:** Bloqueia a edição do `base_value` (usa o valor do local).
    *   **Extra:** Habilita a edição manual do `base_value` para aquele registro específico.

## 4. Impacto no Dashboard e Financeiro
*   O Dashboard deve refletir a separação entre "Dinheiro no Bolso" (Confirmado) e "A Receber" (Pendente/Projeção).
