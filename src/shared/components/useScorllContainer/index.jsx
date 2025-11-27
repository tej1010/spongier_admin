import { useOutletContext } from "react-router-dom";

export function useScrollContainer() {
  return useOutletContext(); // directly returns the ref
}