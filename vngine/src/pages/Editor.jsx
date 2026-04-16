import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useStory } from "@/hooks/useStory"
import { useScenes } from "@/hooks/useScenes"
import { useChoices } from "@/hooks/useChoices"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

function ChoiceLabelInput({ choice, onSave }) {
  const [value, setValue] = useState(choice.label)

  useEffect(() => {
    setValue(choice.label)
  }, [choice.label])

  return (
    <Input
      value={value}
      onChange={e => setValue(e.target.value)}
      onBlur={() => { if (value !== choice.label) onSave(value) }}
      placeholder="Choice text..."
      className="bg-gray-900 border-gray-700 flex-1"
    />
  )
}

export default function Editor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { story, error: storyError, updateStory } = useStory(id)
  const { scenes, loading: scenesLoading, error: scenesError, createScene, updateScene, deleteScene, reorderScene } = useScenes(id)

  const [selectedSceneId, setSelectedSceneId] = useState(null)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState("")
  const [draft, setDraft] = useState(null)

  const { choices, error: choicesError, createChoice, updateChoice, deleteChoice } = useChoices(selectedSceneId)

  // Auto-select first scene once scenes load
  useEffect(() => {
    if (!selectedSceneId && scenes.length > 0) {
      setSelectedSceneId(scenes[0].id)
    }
  }, [scenes])

  // Sync form draft only when switching scenes — not on every scenes update,
  // to avoid overwriting unsaved field changes mid-edit
  useEffect(() => {
    const scene = scenes.find(s => s.id === selectedSceneId)
    setDraft(scene ? { ...scene } : null)
  }, [selectedSceneId])

  const selectedScene = scenes.find(s => s.id === selectedSceneId)

  // Navbar title
  function handleTitleClick() {
    if (!story) return
    setTitleDraft(story.title)
    setIsEditingTitle(true)
  }

  async function commitTitle() {
    setIsEditingTitle(false)
    if (titleDraft.trim() && titleDraft.trim() !== story.title) {
      await updateStory({ title: titleDraft.trim() })
    }
  }

  // Scene list actions
  async function handleAddScene() {
    const scene = await createScene()
    if (scene) setSelectedSceneId(scene.id)
  }

  async function handleDeleteScene(e, sceneId) {
    e.stopPropagation()
    if (!window.confirm("Delete this scene?")) return
    await deleteScene(sceneId)
    if (selectedSceneId === sceneId) {
      const remaining = scenes.filter(s => s.id !== sceneId)
      setSelectedSceneId(remaining[0]?.id ?? null)
    }
  }

  // Scene form
  function handleFieldChange(field, value) {
    setDraft(prev => ({ ...prev, [field]: value }))
  }

  async function handleFieldBlur(field) {
    if (!draft || !selectedScene) return
    if (draft[field] !== selectedScene[field]) {
      await updateScene(selectedSceneId, { [field]: draft[field] })
    }
  }

  if (storyError) {
    return (
      <div className="h-screen w-full bg-gray-950 text-white flex items-center justify-center">
        <p className="text-red-400 text-sm">Story not found.</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-950 text-white overflow-hidden">

      {/* Navbar */}
      <nav className="h-14 shrink-0 bg-gray-900 border-b border-gray-800 px-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
          ← Back
        </Button>

        <div className="w-px h-5 bg-gray-700" />

        {story && (
          isEditingTitle ? (
            <input
              value={titleDraft}
              onChange={e => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={e => {
                if (e.key === "Enter") commitTitle()
                if (e.key === "Escape") setIsEditingTitle(false)
              }}
              autoFocus
              className="bg-transparent border-b border-gray-500 outline-none text-white font-medium text-sm pb-0.5 w-48"
            />
          ) : (
            <span
              onClick={handleTitleClick}
              className="font-medium text-sm cursor-pointer hover:text-gray-300 transition-colors"
            >
              {story.title}
            </span>
          )
        )}

        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            Check Story
          </Button>
          <Button
            variant={story?.is_published ? "default" : "outline"}
            size="sm"
            disabled={!story}
            onClick={() => updateStory({ is_published: !story.is_published })}
          >
            {story?.is_published ? "Published" : "Publish"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={scenes.length === 0}
            onClick={() => window.open(`/play/${id}`, "_blank")}
            title="Play story"
          >
            ▶ Play
          </Button>
        </div>
      </nav>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left panel — scene list */}
        <aside className="w-60 shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {scenesLoading ? (
              <p className="text-gray-500 text-xs px-2 py-3">Loading...</p>
            ) : scenes.length === 0 ? (
              <p className="text-gray-500 text-xs px-2 py-3">No scenes yet.</p>
            ) : (
              scenes.map((scene, index) => (
                <div
                  key={scene.id}
                  onClick={() => setSelectedSceneId(scene.id)}
                  className={`group flex items-center gap-1 rounded-md px-2 py-2 cursor-pointer transition-colors ${
                    selectedSceneId === scene.id
                      ? "bg-gray-700 text-white"
                      : "text-gray-300 hover:bg-gray-800"
                  }`}
                >
                  <span className="flex-1 text-sm truncate">{scene.title}</span>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      onClick={e => { e.stopPropagation(); reorderScene(scene.id, "up") }}
                      disabled={index === 0}
                      className="px-0.5 text-gray-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed text-xs"
                    >
                      ↑
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); reorderScene(scene.id, "down") }}
                      disabled={index === scenes.length - 1}
                      className="px-0.5 text-gray-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed text-xs"
                    >
                      ↓
                    </button>
                    <button
                      onClick={e => handleDeleteScene(e, scene.id)}
                      className="px-0.5 text-red-400 hover:text-red-300 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-2 border-t border-gray-800 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleAddScene}
            >
              + Add Scene
            </Button>
          </div>
        </aside>

        {/* Right panel — scene form */}
        <main className="flex-1 overflow-y-auto p-8">
          {scenesLoading ? null : !selectedScene || !draft ? (
            <div className="h-full flex items-center justify-center">
              <p className="text-gray-500 text-sm">
                {scenes.length === 0 ? "Add a scene to get started." : "Select a scene to edit."}
              </p>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-6">
              {scenesError && (
                <p className="text-red-400 text-sm">{scenesError}</p>
              )}

              <div className="space-y-1.5">
                <Label>Scene Title</Label>
                <Input
                  value={draft.title ?? ""}
                  onChange={e => handleFieldChange("title", e.target.value)}
                  onBlur={() => handleFieldBlur("title")}
                  className="bg-gray-900 border-gray-700"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Content</Label>
                <Textarea
                  value={draft.content ?? ""}
                  onChange={e => handleFieldChange("content", e.target.value)}
                  onBlur={() => handleFieldBlur("content")}
                  rows={6}
                  placeholder="The narrative text the player reads..."
                  className="bg-gray-900 border-gray-700 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Character Name</Label>
                <Input
                  value={draft.character_name ?? ""}
                  onChange={e => handleFieldChange("character_name", e.target.value)}
                  onBlur={() => handleFieldBlur("character_name")}
                  className="bg-gray-900 border-gray-700"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Character Avatar URL</Label>
                <Input
                  value={draft.character_avatar_url ?? ""}
                  onChange={e => handleFieldChange("character_avatar_url", e.target.value)}
                  onBlur={() => handleFieldBlur("character_avatar_url")}
                  placeholder="https://..."
                  className="bg-gray-900 border-gray-700"
                />
                {draft.character_avatar_url && (
                  <img
                    src={draft.character_avatar_url}
                    alt="Character avatar"
                    className="mt-2 h-24 w-24 rounded-lg object-cover border border-gray-700"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Background Image URL</Label>
                <Input
                  value={draft.background_url ?? ""}
                  onChange={e => handleFieldChange("background_url", e.target.value)}
                  onBlur={() => handleFieldBlur("background_url")}
                  placeholder="https://..."
                  className="bg-gray-900 border-gray-700"
                />
                {draft.background_url && (
                  <img
                    src={draft.background_url}
                    alt="Background"
                    className="mt-2 h-36 w-full rounded-lg object-cover border border-gray-700"
                  />
                )}
              </div>

              <Separator className="bg-gray-800" />

              {/* Continue to */}
              <div className="space-y-1.5">
                <Label>Continue to</Label>
                <Select
                  value={draft.next_scene_id ?? ""}
                  onValueChange={value => {
                    const next = value || null
                    handleFieldChange("next_scene_id", next)
                    updateScene(selectedSceneId, { next_scene_id: next })
                  }}
                >
                  <SelectTrigger className="bg-gray-900 border-gray-700">
                    <SelectValue placeholder="End story" />
                  </SelectTrigger>
                  <SelectContent>
                    {scenes.filter(s => s.id !== selectedSceneId).map(scene => (
                      <SelectItem key={scene.id} value={scene.id}>
                        {scene.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-gray-500 text-xs">
                  Where this scene leads when the player continues. Leave blank to end the story.
                </p>
              </div>

              <Separator className="bg-gray-800" />

              {/* Choices */}
              <div className="space-y-3">
                <Label>Choices</Label>
                <p className="text-gray-500 text-xs">
                  Optional. If set, the player picks a choice instead of continuing automatically.
                  Each choice can lead to a different scene.
                </p>

                {choicesError && (
                  <p className="text-red-400 text-sm">{choicesError}</p>
                )}

                {choices.map(choice => (
                  <div key={choice.id} className="flex items-center gap-2">
                    <ChoiceLabelInput
                      choice={choice}
                      onSave={label => updateChoice(choice.id, { label })}
                    />
                    <span className="text-gray-500 text-sm shrink-0">→</span>
                    <Select
                      value={choice.target_scene_id ?? ""}
                      onValueChange={value =>
                        updateChoice(choice.id, { target_scene_id: value || null })
                      }
                    >
                      <SelectTrigger className="bg-gray-900 border-gray-700 w-44 shrink-0">
                        <SelectValue placeholder="Select scene..." />
                      </SelectTrigger>
                      <SelectContent>
                        {scenes.map(scene => (
                          <SelectItem key={scene.id} value={scene.id}>
                            {scene.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <button
                      onClick={() => deleteChoice(choice.id)}
                      className="flex items-center justify-center w-8 h-8 shrink-0 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  disabled={choices.length >= 4}
                  onClick={createChoice}
                  className="mt-1"
                >
                  + Add Choice
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
