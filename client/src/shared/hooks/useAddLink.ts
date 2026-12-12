import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addLink } from "../api/link";

export function useAddLink() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: addLink,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["current-links"] });
        },
    });
}
