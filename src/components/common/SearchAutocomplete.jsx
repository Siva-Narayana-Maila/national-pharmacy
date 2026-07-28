import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Pill } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

export default function SearchAutocomplete({ placeholder, inputClassName, wrapperClassName, showButton = false }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebouncedValue(query, 250)
  const navigate = useNavigate()
  const containerRef = useRef(null)

  useEffect(() => {
    async function search() {
      if (!debouncedQuery.trim()) {
        setResults([])
        return
      }
      setLoading(true)
      const { data, error } = await supabase
        .from('medicines')
        .select('id, name, brand, image_url')
        .eq('status', 'active')
        .ilike('name', `%${debouncedQuery.trim()}%`)
        .limit(6)
      if (!error) setResults(data ?? [])
      setLoading(false)
    }
    search()
  }, [debouncedQuery])

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function goToListing() {
    setOpen(false)
    navigate(`/medicines?q=${encodeURIComponent(query.trim())}`)
  }

  function goToDetail(id) {
    setOpen(false)
    setQuery('')
    navigate(`/medicines/${id}`)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (query.trim()) goToListing()
  }

  return (
    <div ref={containerRef} className={`relative ${wrapperClassName ?? ''}`}>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => query.trim() && setOpen(true)}
            placeholder={placeholder}
            className={inputClassName}
          />
        </div>
        {showButton && (
          <button type="submit" className="bg-brand-500 text-white text-sm font-medium px-5 py-2 rounded-full hover:bg-brand-600 shrink-0">
            Search
          </button>
        )}
      </form>

      {open && query.trim() && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-[280px] bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden z-50">
          {loading ? (
            <p className="text-sm text-gray-400 text-center py-6">Searching…</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No medicines match "{query}"</p>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto">
                {results.map((med) => (
                  <button
                    key={med.id}
                    onClick={() => goToDetail(med.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-left"
                  >
                    <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                      {med.image_url ? (
                        <img src={med.image_url} alt={med.name} className="h-full w-full object-cover" />
                      ) : (
                        <Pill size={16} className="text-gray-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{med.name}</p>
                      {med.brand && <p className="text-xs text-gray-400 truncate">{med.brand}</p>}
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={goToListing}
                className="w-full text-center text-sm font-medium text-brand-600 py-3 border-t border-gray-100 hover:bg-gray-50"
              >
                View all results for "{query}" →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}