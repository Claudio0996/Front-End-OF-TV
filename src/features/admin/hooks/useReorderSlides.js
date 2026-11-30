import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reorderSlides } from "../../../shared/apiClient";
import useAuth from "../../auth/hooks/useAuth";

export const REORDER_MUTATION_KEY = ["reorderSlides"];
const SLIDES_KEY = ["slides"];

// Reordenação com update otimista: a lista muda na hora e volta ao estado anterior se a API falhar.
export default function useReorderSlides() {
  const { state } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: REORDER_MUTATION_KEY,
    mutationFn: (orderedIds) => reorderSlides({ token: state.token, order: orderedIds }),

    onMutate: async (orderedIds) => {
      // Cancela um refetch em andamento para ele não sobrescrever a ordem otimista.
      await queryClient.cancelQueries({ queryKey: SLIDES_KEY, exact: true });

      const previousSlides = queryClient.getQueryData(SLIDES_KEY);

      if (Array.isArray(previousSlides)) {
        const byId = new Map(previousSlides.map((slide) => [slide._id, slide]));
        const optimistic = orderedIds.map((id) => byId.get(id)).filter(Boolean);
        queryClient.setQueryData(SLIDES_KEY, optimistic);
      }

      return { previousSlides };
    },

    onError: (_error, _orderedIds, context) => {
      if (context?.previousSlides) {
        queryClient.setQueryData(SLIDES_KEY, context.previousSlides);
      }
    },

    onSuccess: (response) => {
      if (Array.isArray(response?.data)) {
        queryClient.setQueryData(SLIDES_KEY, response.data);
      }
    },

    onSettled: () => {
      // Atualiza também ["slides", "active"] (ordem de rotação da TV).
      queryClient.invalidateQueries({ queryKey: SLIDES_KEY });
    },
  });
}
