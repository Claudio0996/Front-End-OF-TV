import { useQuery } from "@tanstack/react-query";
import { getActiveSlides } from "../../shared/apiClient.js";

export default function useActiveSlide() {
  const { isPending, isError, data, error } = useQuery({
    queryKey: ["slides", "active"],
    queryFn: getActiveSlides,
    placeholderData: [],
    // A TV só precisa perceber slides novos/removidos; 30s reduz 6x as requisições.
    // Com a aba em segundo plano o polling pausa (padrão do React Query).
    refetchInterval: 30 * 1000,
  });

  return { isPending, isError, data, error };
}
