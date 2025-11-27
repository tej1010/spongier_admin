import { useEffect } from "react"

export function useInfiniteScroll(ref, { hasNextPage, isFetchingNextPage, fetchNextPage, threshold = 2 }) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleScroll = () => {
      const isBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + threshold
      if (isBottom && hasNextPage && !isFetchingNextPage) {
        fetchNextPage()
      }
    }

    el.addEventListener("scroll", handleScroll)
    return () => el.removeEventListener("scroll", handleScroll)
  }, [ref, hasNextPage, isFetchingNextPage, fetchNextPage, threshold])
}
