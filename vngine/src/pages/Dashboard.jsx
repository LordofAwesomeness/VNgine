import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { useStories } from "@/hooks/useStories"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const { stories, loading, hasFetched, error, createStory, renameStory, deleteStory } = useStories()
  const [editingId, setEditingId] = useState(null)
  const [editingTitle, setEditingTitle] = useState("")
  const navigate = useNavigate()

  async function handleCreateStory() {
    const story = await createStory()
    if (story) navigate(`/editor/${story.id}`)
  }

  function startRename(story) {
    setEditingId(story.id)
    setEditingTitle(story.title)
  }

  async function commitRename(id) {
    if (editingTitle.trim()) await renameStory(id, editingTitle.trim())
    setEditingId(null)
  }

  return (
    <div className="min-h-screen w-full bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <span className="font-bold text-lg">VNgine</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">{user?.email}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            className="text-gray-400 hover:text-white"
          >
            Log out
          </Button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">My Stories</h1>
          <Button onClick={handleCreateStory}>New Story</Button>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {!hasFetched ? (
          <p className="text-gray-400 text-sm">Loading...</p>
        ) : stories.length === 0 ? (
          <div className="border border-dashed border-gray-700 rounded-xl p-16 text-center">
            <p className="text-gray-400 text-sm">No stories yet.</p>
            <p className="text-gray-600 text-xs mt-1">
              Click "New Story" to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {stories.map(story => (
              <div
                key={story.id}
                className="flex items-center justify-between p-4 bg-gray-900 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors"
              >
                {editingId === story.id ? (
                  <Input
                    value={editingTitle}
                    onChange={e => setEditingTitle(e.target.value)}
                    onBlur={() => commitRename(story.id)}
                    onKeyDown={e => {
                      if (e.key === "Enter") commitRename(story.id)
                      if (e.key === "Escape") setEditingId(null)
                    }}
                    className="bg-gray-800 border-gray-600 h-7 text-sm w-64"
                    autoFocus
                  />
                ) : (
                  <span
                    className="font-medium cursor-pointer hover:text-gray-300"
                    onClick={() => navigate(`/editor/${story.id}`)}
                  >
                    {story.title}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startRename(story)}
                    className="text-gray-400 hover:text-white text-xs"
                  >
                    Rename
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteStory(story.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => navigate(`/editor/${story.id}`)}
                    className="text-xs"
                  >
                    Open
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}