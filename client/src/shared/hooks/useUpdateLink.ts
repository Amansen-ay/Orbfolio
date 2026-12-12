import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateLink } from "../api/link";

export function useUpdateLink() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateLink,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["current-links"] });
        },
    });
}
