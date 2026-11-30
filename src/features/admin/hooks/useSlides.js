import { useIsMutating, useQuery } from "@tanstack/react-query";
import { getSlides } from "../../../shared/apiClient";
import useAuth from "../../auth/hooks/useAuth";
import { REORDER_MUTATION_KEY } from "./useReorderSlides";

export default function useSlides() {
  const { state } = useAuth();
  // Enquanto uma reordenação está em andamento, pausa o polling para não trazer a ordem antiga de volta.
  const isReordering = useIsMutating({ mutationKey: REORDER_MUTATION_KEY }) > 0;

  const {
    data: slides,
    isPending,
    error,
    isError,
  } = useQuery({
    // A API devolve { success, message, data: [...] }; o cache guarda só o array.
    queryFn: async () => {
      const response = await getSlides(state.token);
      return response.data ?? [];
    },
    queryKey: ["slides"],
    placeholderData: [],
    // As próprias ações do painel já invalidam a lista; o polling só traz mudanças de outros editores.
    refetchInterval: isReordering ? false : 30 * 1000,
  });

  return { slides, isPending, error, isError };
}
