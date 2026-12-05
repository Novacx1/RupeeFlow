import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function useUserCategories() {
  const [categories, setCategories] = useState([])
  useEffect(() => {
    let active = true
    async function fetchCategories() {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session?.user) {
        if (sessionError) console.error('Could not read the signed-in session:', sessionError)
        return
      }
      const { data, error } = await supabase
        .from('Settings')
        .select('user_category')
        .eq('user_id', session.user.id)
        .maybeSingle()
      if (error) {
        console.error('Could not fetch categories:', error)
        return
      }
      if (active) setCategories(Array.isArray(data?.user_category) ? data.user_category : [])
    }
    fetchCategories()
    return () => { active = false }
  }, [])
  return categories
}
