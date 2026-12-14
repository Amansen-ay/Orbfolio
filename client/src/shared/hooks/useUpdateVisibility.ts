import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateVisibility } from "../api/user";

/** Switch the public page between public and private. The UI updates instantly and rolls back on failure. */
export function useUpdateVisibility() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateVisibility,
        onMutate: async (isPublic: boolean) => {
            await queryClient.cancelQueries({ queryKey: ["current-user"] });
            const previous = queryClient.getQueryData(["current-user"]);
            queryClient.setQueryData(["current-user"], (user: Record<string, unknown> | undefined) =>
                user ? { ...user, isPublic } : user
            );
            return { previous };
        },
        onError: (_error, _isPublic, context) => {
            queryClient.setQueryData(["current-user"], context?.previous);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["current-user"] });
        },
    });
}
