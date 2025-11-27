import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useRef, useState } from "react"

export function useInfiniteQueryHook({
  queryKey,
  queryFn,
  basePayload = {},
  limit = 10,
  getList,
  getTotal,
  searchEnabled = false,
  enabled = true,
  refetchOnMount = false,
  gcTime = 10 * 60 * 1000
}) {
  const debounceTimerRef = useRef(null)
  const [searchTerm, setSearchTerm] = useState('')
  // Debounced search term to avoid too many API calls
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  // Merge base payload with search term
  const payload = useMemo(() => {
    const mergedPayload = {
      ...basePayload,
      limit
    }

    if (searchEnabled) {
      mergedPayload.search = debouncedSearchTerm
    }

    return mergedPayload
  }, [basePayload, limit, debouncedSearchTerm, searchEnabled])

  const {
    data,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery({
    queryKey: [queryKey, payload],
    queryFn: ({ pageParam = 0 }) => queryFn({ ...payload, start: pageParam }),
    getNextPageParam: (lastPage, pages) => {
      const totalFetched = pages.length * limit
      const totalAvailable = getTotal(lastPage)
      return totalFetched < totalAvailable ? totalFetched : undefined
    },
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime,
    enabled,
    refetchOnMount
  })

  // Flatten pages
  const flatList = useMemo(() => {
    return data?.pages?.flatMap((page) => getList(page)) || []
  }, [data, getList])

  // Handle infinite scroll trigger
  const handleScrollBottom = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  // Handle search input with debouncing
  const handleSearch = useCallback((input) => {
    const searchValue = input || ''
    setSearchTerm(searchValue)

    // Clear the existing timeout before setting a new one
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Set new timeout and store its ID in the ref
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchValue)
    }, 500)
  }, [])

  return {
    data: flatList,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    onScrollBottom: handleScrollBottom,
    onSearch: handleSearch,
    searchTerm,
    refetch
  }
}
