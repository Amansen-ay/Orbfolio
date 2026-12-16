import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateAppearance, type SavedAppearance } from "../api/user";

/** Saves the public page template and colors, then updates the cached user with what the server stored. */
export function useUpdateAppearance() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateAppearance,
        onSuccess: (updatedUser: { appearance?: SavedAppearance }, sent) => {
            queryClient.setQueryData(["current-user"], (user: Record<string, unknown> | undefined) =>
                user ? { ...user, appearance: updatedUser?.appearance ?? sent } : user
            );
            queryClient.invalidateQueries({ queryKey: ["public-profile"] });
        },
    });
}
