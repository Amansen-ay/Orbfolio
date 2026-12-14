import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reorderLinks } from "../api/link";

type OrderedLink = { id: string };

/**
 * Takes the user's links in their new order, shows that order right away,
 * saves it, and puts the old order back if saving fails.
 */
export function useReorderLinks<T extends OrderedLink>() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (links: T[]) =>
            reorderLinks(links.map((link, index) => ({ id: link.id, order: index + 1 }))),
        onMutate: async (links) => {
            await queryClient.cancelQueries({ queryKey: ["current-links"] });
            const previous = queryClient.getQueryData<T[]>(["current-links"]);
            queryClient.setQueryData(["current-links"], links);
            return { previous };
        },
        onError: (_error, _links, context) => {
            if (context?.previous) queryClient.setQueryData(["current-links"], context.previous);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["current-links"] });
            queryClient.invalidateQueries({ queryKey: ["public-profile"] });
        },
    });
}
