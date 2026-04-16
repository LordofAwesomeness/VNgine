import { create } from "zustand"
import { supabase } from "@/lib/supabase/supabase"

export const useStoriesStore = create((set) => ({
  stories: [],
  loading: false,
  hasFetched: false,
  error: null,

  fetchStories: async (userId) => {
    set({ loading: true, error: null })
    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .order("updated_at", { ascending: false })

    if (error) set({ error: error.message, loading: false })
    else set({ stories: data, loading: false, hasFetched: true })
  },

  createStory: async (userId) => {
    set({ error: null })
    const { data, error } = await supabase
      .from("stories")
      .insert({ user_id: userId, title: "Untitled Story" })
      .select()
      .single()

    if (error) { set({ error: error.message }); return null }
    set(state => ({ stories: [data, ...state.stories] }))
    return data
  },

  renameStory: async (id, title) => {
    set({ error: null })
    const { error } = await supabase
      .from("stories")
      .update({ title })
      .eq("id", id)

    if (error) { set({ error: error.message }); return }
    set(state => ({
      stories: state.stories.map(s => s.id === id ? { ...s, title } : s)
    }))
  },

  deleteStory: async (id) => {
    set({ error: null })
    const { error } = await supabase
      .from("stories")
      .delete()
      .eq("id", id)

    if (error) { set({ error: error.message }); return }
    set(state => ({ stories: state.stories.filter(s => s.id !== id) }))
  },

  reset: () => set({ stories: [], loading: false, hasFetched: false, error: null }),
}))
