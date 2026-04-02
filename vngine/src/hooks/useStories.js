import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/supabase"
import { useAuth } from "@/context/AuthContext"

export function useStories() {
  const { user } = useAuth()
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return
    fetchStories()
  }, [user])

  async function fetchStories() {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .order("updated_at", { ascending: false })

    if (error) setError(error.message)
    else setStories(data)
    setLoading(false)
  }

  async function createStory() {
    setError(null)
    const { data, error } = await supabase
      .from("stories")
      .insert({ user_id: user.id, title: "Untitled Story" })
      .select()
      .single()

    if (error) { setError(error.message); return null }
    setStories(prev => [data, ...prev])
    return data
  }

  async function renameStory(id, title) {
    setError(null)
    const { error } = await supabase
      .from("stories")
      .update({ title })
      .eq("id", id)

    if (error) { setError(error.message); return }
    setStories(prev =>
      prev.map(s => s.id === id ? { ...s, title } : s)
    )
  }

  async function deleteStory(id) {
    setError(null)
    const { error } = await supabase
      .from("stories")
      .delete()
      .eq("id", id)

    if (error) { setError(error.message); return }
    setStories(prev => prev.filter(s => s.id !== id))
  }

  return { stories, loading, error, createStory, renameStory, deleteStory }
}