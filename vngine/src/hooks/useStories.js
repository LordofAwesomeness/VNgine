import { useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { useStoriesStore } from "@/stores/storiesStore"

export function useStories() {
  const { user } = useAuth()
  const { stories, loading, hasFetched, error, fetchStories, createStory, renameStory, deleteStory } = useStoriesStore()

  useEffect(() => {
    if (!user) return
    fetchStories(user.id)
  }, [user])

  return {
    stories,
    loading,
    hasFetched,
    error,
    createStory: () => createStory(user.id),
    renameStory,
    deleteStory,
  }
}
