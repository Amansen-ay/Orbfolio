import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addBlock, arrangeBlocks, deleteBlock, getBlocks, updateBlock, type Block, type BlockArrangementInput, type BlockInput, type BlockType } from "../api/blocks";

const KEY = ["blocks"];

export function useBlocks() {
  return useQuery({ queryKey: KEY, queryFn: getBlocks });
}

export function useAddBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, input }: { type: BlockType; input: BlockInput }) => addBlock(type, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

/** Edits a block. Turning it on or off updates the list right away and rolls back on failure. */
export function useUpdateBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BlockInput & { isActive?: boolean } }) => updateBlock(id, input),
    onMutate: async ({ id, input }) => {
      if (input.isActive === undefined) return;
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<Block[]>(KEY);
      queryClient.setQueryData<Block[]>(KEY, (blocks) => blocks?.map((block) => (block.id === id ? { ...block, isActive: input.isActive! } : block)));
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(KEY, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBlock,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

/** Saves the page order: placement and order of every block, and optionally the link order. */
export function useArrangeBlocks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ items, linkIds }: { items: BlockArrangementInput[]; linkIds?: string[] }) => arrangeBlocks(items, linkIds),
    // Link order can change too, so both lists are reloaded before the call counts as done.
    onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: KEY }), queryClient.invalidateQueries({ queryKey: ["current-links"] })]),
  });
}
