import { useLocation } from "react-router-dom";
import Card from "../../../ui/card";
import { useMemo } from "react";
import FiltersAndSearch from "../../../ui/filtersAndSearch";
import { GradeStatus } from "../../../constants";
import { appendParams, debounce } from "../../../utils";

export default function FiltersCourse({ payload, setPayload }) {
  const location = useLocation();
  const placeholder = useMemo(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes("/resources")) return "Search resources...";
    if (path.includes("/videos")) return "Search videos...";
    if (path.includes("/terms")) return "Search terms...";
    if (path.includes("/subjects")) return "Search subjects...";
    return "Search grades...";
  }, [location.pathname]);


   const handleSearch = debounce((value) => {
    if (value?.length > 0) {
      appendParams({ search: value || '' })
      setPayload({ ...payload, search: value || '' })
    } else if (payload.search && value === '') {
      appendParams({ search: '' })
      setPayload({ ...payload, search: '' })
    }
  }, 500)
  const statusHandle = (val => {
    appendParams({ status: val?.value || '' })
    setPayload({ ...payload, status: val?.value || '' })
  })


  return (
    <Card>
      <FiltersAndSearch
        searchTerm={payload.search || ""}
        setSearchTerm={(e) => handleSearch(e)}
        placeholder={placeholder}
        onClear={() => handleSearch('')}
        filters={[
          {
            options: GradeStatus,
            value: GradeStatus.find(opt => opt.value === payload.status) || null,
            onChange: (val) => statusHandle(val),
            placeholder: "Status",
          },
        ]}
      />
    </Card>
  );
}
