# 📝 Especificação do Módulo de Notas

Este documento define as regras de negócio e o comportamento do sistema de anotações do Ziguerin | Gestor de Plantões.

## 1. Estrutura de Dados (Coleção `notes`)
Cada nota deve conter os seguintes campos:
*   `id`: Identificador único (gerado pelo Firestore).
*   `userId`: ID do usuário proprietário da nota.
*   `title`: Título da nota (string).
*   `content`: Conteúdo da nota (string/markdown).
*   `created_at`: Timestamp de criação.
*   `updated_at`: Timestamp da última modificação.

## 2. Funcionalidades
*   **Listagem em Tempo Real:** As notas devem ser exibidas em um grid, ordenadas pela data de atualização (mais recentes primeiro).
*   **Busca:** Filtro de texto simples que pesquisa no título e no conteúdo das notas carregadas.
*   **CRUD Completo:**
    *   **Criar:** Modal para nova nota.
    *   **Editar:** Ao clicar em uma nota, abre o modal com os dados preenchidos.
    *   **Excluir:** Botão de exclusão com confirmação.

## 3. Interface e UX
*   **Empty State:** Se não houver notas, exibir `EmptyState` com mensagem: "Nenhuma nota encontrada. Que tal anotar algo importante?".
*   **Loading:** Spinner durante o carregamento inicial.
*   **Responsividade:** Grid adaptável (1 coluna no mobile, 2 ou 3 no desktop).
