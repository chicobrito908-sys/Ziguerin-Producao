# Guia Mestre de Arquitetura e Desenvolvimento - Ziguerin | Gestor de Plantões

Este documento define as regras obrigatórias e padrões de arquitetura para o desenvolvimento do projeto Ziguerin, baseando-se na auditoria técnica realizada.

## 1. Regras de Estrutura de Código

### Limite de Linhas (Componentização Estrita)
- **Regra:** Nenhum arquivo de componente (`.tsx`) deve ultrapassar **100 linhas** de código.
- **Ação:** Se um componente atingir esse limite, ele **DEVE** ser dividido em subcomponentes menores ou ter sua lógica extraída para hooks customizados.
- **Objetivo:** Garantir legibilidade, facilidade de teste e manutenção.

### Contexto Único de Dados
- **Regra:** A busca de locais de trabalho (*workplaces*) deve ser feita uma única vez através do `WorkplaceContext.tsx`.
- **Proibição:** É proibido criar novos listeners (`onSnapshot`) para a coleção `workplaces` fora deste contexto.
- **Uso:** Utilize o hook `useWorkplaces()` para acessar os dados em qualquer parte do app.

## 2. Padrões de Lógica e Serviços

### Lógica Financeira Centralizada
- **Localização:** `src/services/financeService.ts`
- **Regra:** Todos os cálculos de lucro bruto, lucro líquido, descontos, horas extras e conversões de moeda devem residir exclusivamente neste arquivo.
- **Objetivo:** Evitar discrepâncias de valores entre diferentes telas (Dashboard, Financeiro, Listas).

### Tratamento de Erros
- **Regra:** Utilize sempre as funções utilitárias em `src/lib/errorHandlers.ts` para operações com o Firebase.

## 3. Design System e UI

### Componentes Base (Design System)
- **Localização:** `src/components/ui/`
- **Componentes Obrigatórios:**
  - `Card.tsx`: Container padrão para seções e itens de lista.
  - `Modal.tsx`: Estrutura base para diálogos e formulários sobrepostos.
  - `Button.tsx`: Botões padronizados com variantes de cor e estado.
- **Proibição:** É proibida a criação de estilos manuais repetidos (Tailwind classes soltas para estruturas idênticas). Utilize os componentes base.

### Animações
- **Biblioteca:** `motion/react` (Framer Motion).
- **Padrão:** Utilize transições suaves para entrada de modais e itens de lista.

## 4. Firebase e Dados

### Blueprint e Regras
- **Regra:** Qualquer alteração na estrutura de dados deve ser refletida primeiro no `firebase-blueprint.json` e as regras de segurança em `firestore.rules` devem ser atualizadas e validadas.

---
*Este guia deve ser seguido rigorosamente em todas as futuras iterações do projeto.*
