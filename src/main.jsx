
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import {
  QueryClient,
} from "@tanstack/react-query"
import {
  PersistQueryClientProvider,
} from "@tanstack/react-query-persist-client"
import {
  createSyncStoragePersister,
} from "@tanstack/query-sync-storage-persister"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

import "./index.css"
import App from "./App.jsx"
import AppErrorBoundary from "./components/AppErrorBoundary.jsx"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
      retry: 2,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
  },
})

const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: "DAY5_REACT_QUERY_CACHE",
})

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 24 * 60 * 60 * 1000,
        buster: "day5-cache-v1",
      }}
    >
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>

      <ReactQueryDevtools initialIsOpen={false} />
    </PersistQueryClientProvider>
  </StrictMode>,
)
