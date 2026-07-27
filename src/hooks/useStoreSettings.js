import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useStoreSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).single()
      if (!error) setSettings(data)
      setLoading(false)
    }
    load()
  }, [])

  return { settings, loading }
}