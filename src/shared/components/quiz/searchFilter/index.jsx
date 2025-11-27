import { CommonStatus } from "../../../constants"
import Card from "../../../ui/card"
import FiltersAndSearch from "../../../ui/filtersAndSearch"
import CustomSelect from "../../../ui/select/customSelect"
import { appendParams, debounce } from "../../../utils"

const SearchFilter = ({ placeholder = 'Search quiz', payload, setPayload }) => {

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
      >
        <div className="flex flex-wrap gap-4 items-start">
          <div style={{ minWidth: 250 }}>
            <CustomSelect
              options={CommonStatus}
              value={CommonStatus.find(opt => opt.value === payload.status) || null}
              onChange={(val) => statusHandle(val)}
              placeholder="Status"
            />
          </div>
        </div>
      </FiltersAndSearch>
    </Card>
  )
}

export default SearchFilter