import { RouterProvider } from "react-router-dom";
import { QueryProvider } from "./QueryProvider";
import { router } from "@/app/router/router";
import { useAuthInterceptor } from "@/features/auth/model/useAuthInterceptor";
import { queryClient } from "./queryClient";

/** Another account's data must never show after a sign-out. */
const clearCache = () => queryClient.clear();

export function AppProviders() {
  useAuthInterceptor(clearCache);
  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}