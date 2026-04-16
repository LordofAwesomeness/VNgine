import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/supabase"

export function useStory(storyId) {
  const [story, setStory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!storyId) return
    fetchStory()
  }, [storyId])

  async function fetchStory() {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .eq("id", storyId)
      .single()

    if (error) setError(error.message)
    else setStory(data)
    setLoading(false)
  }

  async function updateStory(fields) {
    setError(null)
    const { error } = await supabase
      .from("stories")
      .update(fields)
      .eq("id", storyId)

    if (error) { setError(error.message); return }
    setStory(prev => ({ ...prev, ...fields }))
  }

  return { story, loading, error, updateStory }
}
