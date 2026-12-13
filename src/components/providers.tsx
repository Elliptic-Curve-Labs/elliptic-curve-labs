"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NitoConnectionProvider } from "@/components/nito/connection";
import { useState } from "react";


export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (

      <QueryClientProvider client={queryClient}><NitoConnectionProvider>{children}</NitoConnectionProvider></QueryClientProvider>

  );
}


