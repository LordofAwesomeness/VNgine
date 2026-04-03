import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/supabase"

export function useChoices(sceneId) {
  const [choices, setChoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!sceneId) { setChoices([]); setLoading(false); return }
    fetchChoices()
  }, [sceneId])

  async function fetchChoices() {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from("choices")
      .select("*")
      .eq("scene_id", sceneId)
      .order("position", { ascending: true })

    if (error) setError(error.message)
    else setChoices(data)
    setLoading(false)
  }

  async function createChoice() {
    setError(null)
    const maxPosition = choices.length > 0
      ? Math.max(...choices.map(c => c.position))
      : -1

    const { data, error } = await supabase
      .from("choices")
      .insert({ scene_id: sceneId, label: "", position: maxPosition + 1 })
      .select()
      .single()

    if (error) { setError(error.message); return null }
    setChoices(prev => [...prev, data])
    return data
  }

  async function updateChoice(id, fields) {
    setError(null)
    const { error } = await supabase
      .from("choices")
      .update(fields)
      .eq("id", id)

    if (error) { setError(error.message); return }
    setChoices(prev =>
      prev.map(c => c.id === id ? { ...c, ...fields } : c)
    )
  }

  async function deleteChoice(id) {
    setError(null)
    const { error } = await supabase
      .from("choices")
      .delete()
      .eq("id", id)

    if (error) { setError(error.message); return }
    setChoices(prev => prev.filter(c => c.id !== id))
  }

  return { choices, loading, error, createChoice, updateChoice, deleteChoice }
}
