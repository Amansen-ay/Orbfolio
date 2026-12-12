import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteLink } from "../api/link";

export function useDeleteLink() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteLink,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["current-links"] });
        },
    });
}
