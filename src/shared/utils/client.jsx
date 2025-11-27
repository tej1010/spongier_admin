import { useState } from 'react'
import PropTypes from 'prop-types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

function QueryProvider({ children }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
            select: (d) => d?.data || d,
            staleTime: 60 * 1000 // 1 minute default
          }
        }
      })
  )

  return (
    <QueryClientProvider client={client}>
      {children(client)}
    </QueryClientProvider>
  )
}

QueryProvider.propTypes = {
  children: PropTypes.node.isRequired
}

export default QueryProvider
