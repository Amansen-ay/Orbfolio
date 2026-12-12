import { useQuery } from "@tanstack/react-query";
import {getCurrentLinks} from '../api/link';

export function useCurrentLinks() {
    return useQuery({
        queryKey: ["current-links"],
        queryFn: getCurrentLinks,
    });
}