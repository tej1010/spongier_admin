import { Suspense, lazy } from "react";
import { routes } from "./router";
import { RouterProvider } from "react-router-dom";
import QueryProvider from "./shared/utils/client";
import ModalProvider from "./shared/ui/modal";

const Toaster = lazy(() => import('./shared/ui/toaster'))

function App() {
  return (
    <QueryProvider>
      {(queryClient) => (
        <>
          <RouterProvider router={routes(queryClient)} />
          <Suspense>
            <Toaster
              position="bottom-center"
              reverseOrder={false}
            />
          </Suspense>
          <Suspense>
            <ModalProvider />
          </Suspense>
        </>
      )}
    </QueryProvider>
  )
}

export default App
