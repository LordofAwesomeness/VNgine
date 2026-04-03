import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/supabase"

export function useScenes(storyId) {
  const [scenes, setScenes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!storyId) return
    fetchScenes()
  }, [storyId])

  async function fetchScenes() {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from("scenes")
      .select("*")
      .eq("story_id", storyId)
      .order("position", { ascending: true })

    if (error) setError(error.message)
    else setScenes(data)
    setLoading(false)
  }

  async function createScene() {
    setError(null)
    const maxPosition = scenes.length > 0
      ? Math.max(...scenes.map(s => s.position))
      : -1

    const { data: scene, error: sceneError } = await supabase
      .from("scenes")
      .insert({ story_id: storyId, title: "New Scene", position: maxPosition + 1 })
      .select()
      .single()

    if (sceneError) { setError(sceneError.message); return null }

    // If this is the first scene, set it as the story's start scene
    if (scenes.length === 0) {
      const { error: storyError } = await supabase
        .from("stories")
        .update({ start_scene_id: scene.id })
        .eq("id", storyId)

      if (storyError) setError(storyError.message)
    }

    setScenes(prev => [...prev, scene])
    return scene
  }

  async function updateScene(id, fields) {
    setError(null)
    const { error } = await supabase
      .from("scenes")
      .update(fields)
      .eq("id", id)

    if (error) { setError(error.message); return }
    setScenes(prev =>
      prev.map(s => s.id === id ? { ...s, ...fields } : s)
    )
  }

  async function deleteScene(id) {
    setError(null)
    const { error } = await supabase
      .from("scenes")
      .delete()
      .eq("id", id)

    if (error) { setError(error.message); return }

    const remaining = scenes.filter(s => s.id !== id)
    setScenes(remaining)

    // If the deleted scene was the start scene, promote the new first scene
    const deletedScene = scenes.find(s => s.id === id)
    const { data: story } = await supabase
      .from("stories")
      .select("start_scene_id")
      .eq("id", storyId)
      .single()

    if (story?.start_scene_id === id) {
      const newStart = remaining[0]?.id ?? null
      await supabase
        .from("stories")
        .update({ start_scene_id: newStart })
        .eq("id", storyId)
    }
  }

  async function reorderScene(id, direction) {
    setError(null)
    const index = scenes.findIndex(s => s.id === id)
    const swapIndex = direction === "up" ? index - 1 : index + 1

    if (swapIndex < 0 || swapIndex >= scenes.length) return

    const current = scenes[index]
    const swap = scenes[swapIndex]

    const updates = [
      supabase.from("scenes").update({ position: swap.position }).eq("id", current.id),
      supabase.from("scenes").update({ position: current.position }).eq("id", swap.id),
    ]

    const results = await Promise.all(updates)
    const err = results.find(r => r.error)?.error
    if (err) { setError(err.message); return }

    setScenes(prev => {
      const next = [...prev]
      next[index] = { ...current, position: swap.position }
      next[swapIndex] = { ...swap, position: current.position }
      return next.sort((a, b) => a.position - b.position)
    })
  }

  return { scenes, loading, error, createScene, updateScene, deleteScene, reorderScene }
}
