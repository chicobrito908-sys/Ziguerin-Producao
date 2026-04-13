# 🏢 Fluxo de Detalhes do Local (Workplace Detail)

Este documento define o comportamento esperado ao navegar para os detalhes de um local de trabalho específico.

## 1. Seleção e Navegação
*   **Origem:** Barra Lateral (`Layout.tsx`).
*   **Ação:** Ao clicar em um local, o estado `currentPage` deve ser atualizado para `workplace_{id}`.
*   **Destino:** `AppContent.tsx` intercepta este estado e renderiza o `ServiceContainer`.

## 2. Carregamento de Dados
*   **Filtro:** O `ServiceContainer` deve receber o objeto `workplace` completo via Props.
*   **Query Firestore:** O listener no `ServiceContainer` deve filtrar obrigatoriamente por `userId` E `workplaceId`.
*   **Título Dinâmico:** O `ServiceToolbar` dentro do container deve exibir o nome e a cor do local selecionado.

## 3. Segurança e Resiliência
*   **Local Inexistente:** Se o ID no estado `currentPage` não corresponder a nenhum local no `WorkplaceContext`, o sistema deve exibir o componente `ErrorState` com a mensagem: "Local de trabalho não encontrado.".
*   **Troca Rápida:** Ao trocar de local na barra lateral, o `ServiceContainer` deve limpar a lista anterior e mostrar o estado de carregamento (`isLoading`) para o novo local.

## 4. Componentes Envolvidos
*   `Layout.tsx`: Dispara a navegação.
*   `AppContent.tsx`: Gerencia a rota interna e valida o local.
*   `ServiceContainer.tsx`: Carrega os serviços específicos.
*   `ErrorState.tsx`: Fallback para IDs inválidos.
