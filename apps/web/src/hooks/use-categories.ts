"use client";
import {useQuery} from "@tanstack/react-query";
import type {CategoryList} from "@cabildo-abierto/api";
import {get} from "@/utils/react/fetch";
export function useCategories() {
    return useQuery({queryKey: ["categories"], staleTime: 300_000, queryFn: async () => {
        const result = await get<CategoryList>("/categories");
        if ("error" in result) throw new Error(result.error);
        return result.value;
    }});
}
