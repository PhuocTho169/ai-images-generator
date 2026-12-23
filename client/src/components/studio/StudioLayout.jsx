import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import Modal from "../ui/Modal"
import UserAvatar from "../ui/UserAvatar"
import api, { resolveAssetUrl } from "../../services"
import { useChatStore } from "../../stores/ChatStore"
import {
  LayoutGrid,
  Workflow,
  Images,
  Settings,
  Sparkles,
  Menu,
  Image,
  Plus,
  ArrowRight,
  X,
  Mail,
  LogOut,
  Shield,
  Zap,
  ChevronRight,
  ChevronDown,
  FileText,
  UserRound,
  Layers,
  Copy,
  Check,
  BookMarked,
  Save,
  Trash2,
  Download,
  Pencil,
} from "lucide-react"

const SIDEBAR_ITEMS = [
  { key: "studio", label: "Studio", icon: <LayoutGrid size={18} /> },
  { key: "gallery", label: "Gallery", icon: <Images size={18} /> },
  { key: "flows", label: "Flows", icon: <Workflow size={18} /> },
  { key: "settings", label: "Settings", icon: <Settings size={18} /> },
]

const ACCOUNT_MENU = [
  { key: "account", label: "Account Management", icon: <UserRound size={15} /> },
  { key: "settings", label: "Settings", icon: <Settings size={15} /> },
  { key: "terms", label: "Terms and policies", icon: <FileText size={15} /> },
  { key: "logout", label: "Logout", icon: <LogOut size={15} />, danger: true },
]

const StudioSidebar = ({ activeSection, onSectionChange, mobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const {
    conversations,
    conversationId,
    loadingConversations,
    loadConversations,
    loadConversation,
    newChat,
    deleteConversation,
  } = useChatStore()
  const activeKey = activeSection || "studio"
  const activeIndex = SIDEBAR_ITEMS.findIndex(item => item.key === activeKey)

  const [menuOpen, setMenuOpen] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  const openConversation = (id) => {
    loadConversation(id)
    onSectionChange?.("studio")
    onCloseMobile?.()
  }

  const startNewChat = () => {
    newChat()
    onSectionChange?.("studio")
    onCloseMobile?.()
  }

  const handleDeleteConversation = async (event, id) => {
    event.stopPropagation()
    if (!confirm("Delete this chat?")) return
    try {
      await deleteConversation(id)
    } catch (error) {
      console.error("Failed to delete conversation:", error)
    }
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-[#efeff1] border-r border-black/[0.07] z-50 flex flex-col px-5 py-6 overflow-y-auto transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* App header */}
        <div className="flex items-center gap-3 mb-8">
          <img
            src="/logo.png"
            alt="Kivvi"
            className="h-9 w-auto object-contain brightness-0"
          />
          <span className="font-semibold text-sm text-neutral-900 tracking-tight">Studio</span>
          <button
            onClick={onCloseMobile}
            className="ml-auto lg:hidden text-neutral-500 hover:text-neutral-900"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = activeKey === item.key
            return (
              <button
                key={item.key}
                onClick={() => {
                  onSectionChange(item.key)
                  onCloseMobile?.()
                }}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-xl transition-colors ${
                  isActive ? "bg-black/[0.06] text-neutral-900 font-medium" : "text-neutral-500 hover:text-neutral-900 hover:bg-black/[0.05]"
                }`}
              >
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Conversation history (ChatGPT-style list) */}
        <div className="mt-6 flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
              Recent chats
            </span>
            <button
              type="button"
              onClick={startNewChat}
              aria-label="New chat"
              className="flex h-6 w-6 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-black/[0.06] hover:text-neutral-900"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto pr-0.5">
            {loadingConversations && conversations.length === 0 ? (
              <p className="px-2 py-2 text-[11px] text-neutral-400">Loading chats…</p>
            ) : conversations.length === 0 ? (
              <p className="px-2 py-2 text-[11px] text-neutral-400">
                No chats yet. Describe an image to start one.
              </p>
            ) : (
              conversations.map((conversation) => {
                const isActive = conversation.id === conversationId
                return (
                  <div
                    key={conversation.id}
                    className={`group flex items-center gap-1 rounded-lg transition-colors ${
                      isActive ? "bg-black/[0.07]" : "hover:bg-black/[0.05]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openConversation(conversation.id)}
                      className="min-w-0 flex-1 px-2.5 py-2 text-left"
                    >
                      <p
                        className={`truncate text-xs ${
                          isActive ? "font-medium text-neutral-900" : "text-neutral-700"
                        }`}
                      >
                        {conversation.title || "New conversation"}
                      </p>
                      <p className="truncate text-[10px] text-neutral-400">
                        {conversation.preview || "Empty conversation"}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={(event) => handleDeleteConversation(event, conversation.id)}
                      aria-label="Delete chat"
                      className="mr-1 hidden h-6 w-6 shrink-0 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-red-500/10 hover:text-red-500 group-hover:flex"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Active indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900 transition-all duration-300" style={{ left: `${activeIndex * 33.33}%`, width: '33.33%' }} />

        {/* Bottom panels */}
        <div className="mt-auto pt-8 flex flex-col gap-3">
          {/* Account menu */}
          <div className="relative">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-black/10 bg-white px-2.5 py-2">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-label="Open account menu"
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left transition-colors hover:bg-black/[0.05]"
              >
                <UserAvatar user={user} size={28} />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-xs font-semibold text-neutral-900">
                    {user?.username || "Studio Creative"}
                  </span>
                  <span className="truncate text-[10px] font-medium text-neutral-500">
                    {user?.email || "Pro Plan"}
                  </span>
                </div>
              </button>
            </div>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_20px_60px_-12px_rgba(0,0,0,0.16)]">
                  <div className="flex items-center gap-2.5 border-b border-black/10 px-4 py-3">
                    <UserAvatar user={user} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-neutral-900">
                        {user?.username || "Studio Creative"}
                      </p>
                      <p className="truncate text-[10px] text-neutral-500">{user?.email || "user@gmail.com"}</p>
                    </div>
                  </div>
                  <div className="p-1.5">
                    {ACCOUNT_MENU.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={async () => {
                          setMenuOpen(false)
                          if (item.key === "account") {
                            onSectionChange?.("account")
                            onCloseMobile?.()
                          }
                          if (item.key === "settings") {
                            onSectionChange?.("settings")
                            onCloseMobile?.()
                          }
                          if (item.key === "terms") setTermsOpen(true)
                          if (item.key === "logout") {
                            await logout()
                            navigate("/login")
                          }
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          item.danger
                            ? "text-red-500 hover:bg-red-500/10"
                            : "text-neutral-900 hover:bg-black/[0.05]"
                        }`}
                      >
                        <span className={item.danger ? "text-red-500" : "text-neutral-500"}>{item.icon}</span>
                        <span className="flex-1">{item.label}</span>
                        <ChevronRight size={13} className={item.danger ? "text-red-500/70" : "text-neutral-400"} />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>

      <Modal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title="Terms and policies"
        description="A short summary of how the studio treats your account and images."
      >
        <ul className="space-y-3 text-sm text-neutral-900">
          <li className="flex gap-2">
            <Shield size={15} className="mt-0.5 shrink-0 text-purple" />
            <span>Your account data (email, username, avatar) is used only to sign you in and personalise the studio.</span>
          </li>
          <li className="flex gap-2">
            <Image size={15} className="mt-0.5 shrink-0 text-purple" />
            <span>Prompts and generated images stay yours; we store them so you can revisit them in Gallery and History.</span>
          </li>
          <li className="flex gap-2">
            <Zap size={15} className="mt-0.5 shrink-0 text-purple" />
            <span>Use the studio for lawful, original creative work. Abusive or infringing prompts may be removed.</span>
          </li>
          <li className="flex gap-2">
            <LogOut size={15} className="mt-0.5 shrink-0 text-purple" />
            <span>You can sign out or request deletion of your account and its images at any time.</span>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => setTermsOpen(false)}
          className="btn-primary mt-6 w-full justify-center py-2.5 text-ink"
        >
          Close
        </button>
      </Modal>
    </>
  )
}

/** Image creation workbench. */
const showcaseCards = [
  { badge: "Cinematic 3D", title: "Neon Cyberpunk Botanica", desc: "Luminous botanical greenhouse in Tokyo 2089", aspect: "16:9", image: "/banner1.png" },
  { badge: "Photorealistic", title: "Studio Editorial Portrait", desc: "Cinematic 85mm portrait, golden hour rim lighting", aspect: "4:3", image: "/banner2.png" },
  { badge: "Architecture", title: "Minimalist Nordic Pavilion", desc: "Curved concrete cantilever over serene lake", aspect: "3:2", image: "/banner3.png" },
  { badge: "Anime & Concept", title: "Floating Citadel of Clouds", desc: "Makoto Shinkai aesthetic, floating island", aspect: "16:9", image: "/banner4.png" },
]

const aspectSizes = {
  "1:1": [1024, 1024],
  "16:9": [1344, 768],
}

const HALFTONE = {
  backgroundImage: "radial-gradient(rgba(0,0,0,0.32) 1px, transparent 1px)",
  backgroundSize: "5px 5px",
  maskImage: "radial-gradient(ellipse at center, #000 20%, transparent 72%)",
  WebkitMaskImage: "radial-gradient(ellipse at center, #000 20%, transparent 72%)",
}

// The studio chat talks back for small talk and only spends a render when the
// message actually reads like an image prompt.
const VISUAL_HINTS = [
  "image", "picture", "photo", "portrait", "poster", "banner", "logo",
  "illustration", "render", "artwork", "draw", "paint", "cinematic",
  "realistic", "anime", "3d", "scene", "scenery", "landscape", "city",
  "sunset", "sunrise", "night", "character", "lighting", "camera", "lens",
  "anh", "hinh", "tranh", "ve", "chup", "thiet ke", "phong canh",
  "chan dung", "meo", "cho", "bien", "nui", "ruong", "nha", "xe", "canh",
]

const SMALL_TALK = /\b(hi|hey|hello|yo|chao|alo|thanks|thank you|cam on|ok|oke|okay|test|who are you|what can you do|ban la ai|giup|help)\b/i

const stripAccents = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, (char) => (char === "đ" ? "d" : "D"))

const hasVisualHint = (text) =>
  VISUAL_HINTS.some((hint) => new RegExp(`\\b${hint}\\b`).test(text))

const isImageRequest = (text) => {
  const normalized = stripAccents(text.toLowerCase()).trim()
  if (!normalized) return false
  if (hasVisualHint(normalized)) return true
  if (SMALL_TALK.test(normalized)) return false
  return normalized.split(/\s+/).length >= 6
}

const casualReply = (text) => {
  const normalized = stripAccents(text.toLowerCase())
  if (/thank|cam on/.test(normalized)) {
    return "You're welcome. Send me a scene whenever you want an image."
  }
  if (/who are you|what can you do|ban la ai|giup|help/.test(normalized)) {
    return "I'm Kivvi's image agent. Describe a scene and I'll render it — or ask me for a script, a caption or a video idea."
  }
  return "Hello! I can help you create an image, make a video, or write something like a script or caption. Describe the picture you want and I'll generate it."
}

const PROMPT_ENHANCEMENTS = ["cinematic lighting", "ultra detailed", "volumetric light", "8k"]

const enhancePromptText = (text) => {
  const base = String(text || "").trim()
  if (!base) return base
  const lower = base.toLowerCase()
  const missing = PROMPT_ENHANCEMENTS.filter((item) => !lower.includes(item))
  return missing.length ? `${base}, ${missing.join(", ")}` : base
}

// Downscale large photos before sending them as base64 so image-to-image stays
// well under the API body limit.
const fileToDataUrl = (file, maxSize = 1536) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const width = Math.max(1, Math.round(img.width * scale))
      const height = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      canvas.getContext("2d").drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(objectUrl)
      resolve(canvas.toDataURL("image/jpeg", 0.85))
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error("Could not read this image"))
    }

    img.src = objectUrl
  })

const StudioSection = ({ prompt, setPrompt, generate, isGenerating, generationStatus, generationId = null, generationSeed = null, queuePosition = null, images = [], models = [], selectedModelId = "", setSelectedModelId }) => {
  const { user } = useAuth()
  const {
    conversationId,
    messages,
    setMessages,
    setConversationId,
    loadConversations,
    replaceMessageId,
  } = useChatStore()
  const autoEnhance = user?.settings?.autoEnhance ?? true
  const [keywords, setKeywords] = useState([])
  const [localError, setLocalError] = useState(null)
  const [copiedId, setCopiedId] = useState(null)
  const [thinking, setThinking] = useState(false)
  const [pendingImageId, setPendingImageId] = useState(null)
  const [references, setReferences] = useState([])
  const [strength, setStrength] = useState(0.6)
  const [seedInput, setSeedInput] = useState("")
  const [aspect, setAspect] = useState("1:1")
  const [guideOpen, setGuideOpen] = useState(false)
  const [presets, setPresets] = useState([])
  const [presetsOpen, setPresetsOpen] = useState(false)
  const [savePresetOpen, setSavePresetOpen] = useState(false)
  const [presetName, setPresetName] = useState("")
  const [presetBusy, setPresetBusy] = useState(false)
  const [presetNotice, setPresetNotice] = useState("")
  const promptRef = useRef(null)
  const fileInputRef = useRef(null)

  const loadPresets = async () => {
    try {
      const res = await api.get("/presets")
      setPresets(res.data?.data?.presets || [])
    } catch (error) {
      console.error("Failed to load prompt presets:", error)
    }
  }

  useEffect(() => {
    loadPresets()
  }, [])

  const handleAddReferences = async (event) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    try {
      const items = await Promise.all(
        files.slice(0, 4).map(async (file) => ({
          name: file.name,
          url: URL.createObjectURL(file),
          dataUrl: await fileToDataUrl(file),
        })),
      )
      setReferences((prev) => [...prev, ...items].slice(0, 4))
    } catch (error) {
      console.error("Failed to read reference image:", error)
    } finally {
      event.target.value = ""
    }
  }

  const removeReference = (url) => {
    setReferences((prev) => prev.filter((ref) => ref.url !== url))
  }

  const saveCurrentPreset = async () => {
    const promptText = prompt.trim()
    if (!promptText) {
      setPresetNotice("Write a prompt first.")
      return
    }
    setPresetBusy(true)
    setPresetNotice("")
    try {
      const [presetWidth, presetHeight] = aspectSizes[aspect] || aspectSizes["1:1"]
      await api.post("/presets", {
        name: presetName.trim() || promptText.slice(0, 40),
        prompt: promptText,
        modelId: selectedModelId || undefined,
        width: presetWidth,
        height: presetHeight,
        steps: 20,
        cfgScale: 7,
        seed: seedInput.trim() || null,
      })
      setSavePresetOpen(false)
      setPresetName("")
      await loadPresets()
    } catch (error) {
      setPresetNotice(
        error.response?.data?.error?.message || "Could not save this prompt.",
      )
    } finally {
      setPresetBusy(false)
    }
  }

  const applyPreset = (preset) => {
    setPrompt(preset.prompt)
    if (preset.modelId) setSelectedModelId?.(preset.modelId)
    if (preset.seed) setSeedInput(String(preset.seed))
    if (preset.width && preset.height) {
      setAspect(preset.width >= preset.height * 1.4 ? "16:9" : "1:1")
    }
    setPresetsOpen(false)
    requestAnimationFrame(() => promptRef.current?.focus())
  }

  const deletePreset = async (presetId) => {
    try {
      await api.delete(`/presets/${presetId}`)
      setPresets((prev) => prev.filter((item) => item.id !== presetId))
    } catch (error) {
      console.error("Failed to delete preset:", error)
    }
  }

  const autoGrow = () => {
    const el = promptRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }

  useEffect(() => {
    autoGrow()
  }, [prompt])

  const analyzeKeywords = (text) => {
    const cleaned = text.replace(/[^a-zA-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim()
    if (!cleaned) return []
    const words = cleaned.split(/\s+/)
    const filtered = words.filter((w) => w.length >= 3 && !/^\d+$/.test(w))
    const seen = new Set()
    const unique = []
    for (const word of filtered) {
      const base = word.toLowerCase()
      if (!seen.has(base)) {
        seen.add(base)
        unique.push(word)
      }
    }
    return unique.slice(0, 8)
  }

  const formatTime = (date) => {
    const pad = (value) => String(value).padStart(2, "0")
    return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(
      date.getHours(),
    )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  }

  // Only called for messages that read like an image prompt.
  const runGeneration = async (text, assistantId) => {
    try {
      const finalPrompt = autoEnhance ? enhancePromptText(text) : text
      const detected = analyzeKeywords(finalPrompt)
      const [width, height] = aspectSizes[aspect] || aspectSizes["1:1"]
      setKeywords(detected)
      setLocalError(null)
      await generate({
        prompt: finalPrompt,
        negativePrompt: undefined,
        width,
        height,
        keywords: detected,
        initImage: references[0]?.dataUrl,
        denoise: references.length > 0 ? strength : undefined,
        seed: seedInput.trim() || undefined,
      })
    } catch (err) {
      const message =
        err.response?.data?.error?.message || err.message || "Generation failed"
      setLocalError(message)
      setMessages((prev) =>
        prev.map((item) =>
          item.id === assistantId ? { ...item, pending: false, text: message } : item,
        ),
      )
      setPendingImageId(null)
    }
  }

  const pushAssistant = (text, id) => {
    const message = {
      id: id || `${Date.now()}-a`,
      role: "assistant",
      text,
      at: new Date(),
    }
    setMessages((prev) => [...prev, message])
    return message
  }

  // Persist a locally produced assistant turn (fallback reply or rendered image).
  const persistAssistant = async (targetConversationId, { text, images, generationId: genId }) => {
    if (!targetConversationId) return null
    // Store origin-relative image paths so the conversation still works when
    // the app is opened from another host (e.g. an ngrok tunnel).
    const storedImages = (images || []).map((url) =>
      typeof window !== "undefined" && url.startsWith(window.location.origin)
        ? url.slice(window.location.origin.length)
        : url,
    )
    try {
      const res = await api.post(`/chat/conversations/${targetConversationId}/messages`, {
        role: "assistant",
        content: text || "",
        images: storedImages,
        generationId: genId || undefined,
      })
      return res.data?.data?.message || null
    } catch (error) {
      console.error("Failed to persist assistant message:", error)
      return null
    }
  }

  // Queue a render: the placeholder is filled in by the polling effect above.
  const startGeneration = (imagePrompt) => {
    const assistantId = `${Date.now()}-a`
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", text: "", pending: true, at: new Date() },
    ])
    setPendingImageId(assistantId)
    runGeneration(imagePrompt, assistantId)
  }

  const submitPrompt = async () => {
    const text = prompt.trim()
    if (!text || isGenerating || thinking) return

    const userMessage = { id: `${Date.now()}-u`, role: "user", text, at: new Date() }
    const history = [...messages.filter((item) => !item.pending), userMessage]

    setMessages(history)
    setPrompt("")
    setCopiedId(null)
    setLocalError(null)
    setThinking(true)

    // The chat model decides between talking and rendering. If it is not
    // configured (or unreachable) the local keyword routing takes over.
    let decision = null
    let failure = null
    let activeConversationId = conversationId
    let savedUserMessageId = null
    let savedAssistantMessageId = null
    try {
      const res = await api.post("/chat", {
        messages: history.map((item) => ({ role: item.role, content: item.text })),
        conversationId: conversationId || undefined,
      })
      decision = res.data?.data || null
      activeConversationId = decision?.conversationId || conversationId
      savedUserMessageId = decision?.userMessageId || null
      savedAssistantMessageId = decision?.assistantMessageId || null
      if (activeConversationId) setConversationId(activeConversationId)
    } catch (err) {
      decision = null
      failure = err.response?.data?.error?.message || err.response?.data?.message || err.message
    }

    setThinking(false)

    // Keep the local turn in sync with the persisted row.
    if (savedUserMessageId) {
      setMessages((prev) =>
        prev.map((item) => (item.id === userMessage.id ? { ...item, id: savedUserMessageId } : item)),
      )
    }

    if (decision?.configured) {
      if (decision.reply) pushAssistant(decision.reply, savedAssistantMessageId)
      if (decision.imagePrompt) startGeneration(decision.imagePrompt)
      loadConversations()
      return
    }

    // The model is configured but the request failed (bad key, quota, network).
    if (failure) {
      if (isImageRequest(text)) {
        startGeneration(text)
        loadConversations()
        return
      }
      const reply = `I couldn't reach the chat model: ${failure}`
      const local = pushAssistant(reply)
      const saved = await persistAssistant(activeConversationId, { text: reply })
      if (saved?.id) replaceMessageId(local.id, saved.id)
      loadConversations()
      return
    }

    if (isImageRequest(text)) {
      startGeneration(text)
      loadConversations()
      return
    }

    const reply = casualReply(text)
    const local = pushAssistant(reply)
    const saved = await persistAssistant(activeConversationId, { text: reply })
    if (saved?.id) replaceMessageId(local.id, saved.id)
    loadConversations()
  }

  // Fold the polled result back into the assistant message that asked for it.
  useEffect(() => {
    if (!pendingImageId || isGenerating) return
    const failed =
      Boolean(localError) || generationStatus === "FAILED" || generationStatus === "CANCELLED"
    const done = generationStatus === "COMPLETED" && images.length > 0
    if (!failed && !done) return

    setMessages((prev) =>
      prev.map((item) => {
        if (item.id !== pendingImageId) return item
        if (failed) {
          return {
            ...item,
            pending: false,
            text:
              localError ||
              "I couldn't render that. Check the image service configuration (COMFYUI_BASE_URL in server/.env) and try again.",
          }
        }
        return {
          ...item,
          pending: false,
          text: "Here is what I made from your prompt.",
          images,
          seed: generationSeed,
        }
      }),
    )

    // Persist the finished image turn so the conversation survives a reload.
    if (done) {
      const targetConversationId = useChatStore.getState().conversationId
      persistAssistant(targetConversationId, {
        text: "Here is what I made from your prompt.",
        images,
        generationId,
      }).then((saved) => {
        if (saved?.id) replaceMessageId(pendingImageId, saved.id)
        loadConversations()
      })
    }

    setPendingImageId(null)
  }, [pendingImageId, isGenerating, images, generationStatus, generationSeed, localError, generationId, loadConversations, replaceMessageId, setMessages])

  const copyMessage = async (message) => {
    try {
      await navigator.clipboard.writeText(message.text)
      setCopiedId(message.id)
      window.setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // Clipboard access can be blocked; ignore silently.
    }
  }

  const applyStyle = (style) => {
    setPrompt((prev) => {
      const base = prev.trim()
      if (!base) return style
      return base.toLowerCase().includes(style.toLowerCase()) ? base : `${base}, ${style}`
    })
    requestAnimationFrame(() => promptRef.current?.focus())
  }

  const enhancePrompt = () => {
    const base = prompt.trim()
    if (!base) return
    const enhanced = enhancePromptText(base)
    if (enhanced === base) return
    setPrompt(enhanced)
    requestAnimationFrame(() => {
      autoGrow()
      promptRef.current?.focus()
    })
  }

  return (
    <motion.div className="flex-1 lg:pl-72 flex flex-col overflow-y-auto bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      {/* Top header bar */}
      <header className="flex items-center justify-between px-4 sm:px-8 py-5 border-b border-black/10 bg-white z-20 shrink-0 sticky top-0">
        <button
          onClick={() => window.dispatchEvent(new Event("open-studio-sidebar"))}
          className="lg:hidden text-neutral-500 hover:text-neutral-900"
          aria-label="Open sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="hidden sm:flex items-center gap-3 text-xs font-medium text-neutral-500">
          <div>Feedback</div>
          <div>Docs</div>
        </div>

      </header>

      <div className="px-4 sm:px-8 py-6 flex-1">
        <div className="mx-auto w-full max-w-3xl">
          {messages.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-[300px] flex-col gap-7 rounded-3xl border border-black/10 bg-neutral-50 px-4 py-6 sm:px-8 sm:py-8"
            >
              <AnimatePresence initial={false}>
                {messages.map((message) =>
                  message.role === "user" ? (
                    <motion.div
                      key={message.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col items-end"
                    >
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-black/[0.06] px-4 py-3 text-sm leading-relaxed text-neutral-900">
                        {message.text}
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-[11px] text-neutral-400">
                        <span>{formatTime(message.at)}</span>
                        <button
                          type="button"
                          onClick={() => copyMessage(message)}
                          className="text-neutral-400 transition-colors hover:text-neutral-600"
                          aria-label="Copy prompt"
                        >
                          {copiedId === message.id ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={message.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-[92%] text-sm leading-relaxed text-neutral-700"
                    >
                      {message.pending ? (
                        <p className="flex items-center gap-2 text-neutral-500">
                          <span>Generating your image</span>
                          {isGenerating && generationStatus ? (
                            <span className="text-[10px] uppercase tracking-[0.18em] text-purple">
                              {generationStatus}
                              {queuePosition
                                ? ` · Queue #${queuePosition}`
                                : ""}
                            </span>
                          ) : null}
                          <span className="inline-flex gap-1">
                            {[0, 1, 2].map((i) => (
                              <motion.span
                                key={i}
                                className="h-1 w-1 rounded-full bg-neutral-500"
                                animate={{ opacity: [0.2, 1, 0.2] }}
                                transition={{
                                  duration: 1.1,
                                  repeat: Infinity,
                                  delay: i * 0.18,
                                }}
                              />
                            ))}
                          </span>
                        </p>
                      ) : (
                        <>
                          {message.text ? <p>{message.text}</p> : null}
                          {message.images?.length ? (
                            <>
                              <div className="mt-4 grid grid-cols-2 gap-3">
                                {message.images.map((url, i) => (
                                  <a
                                    key={i}
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="overflow-hidden rounded-xl border border-black/10"
                                  >
                                    <img
                                      src={url}
                                      alt={`Generated image ${i + 1}`}
                                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                                    />
                                  </a>
                                ))}
                              </div>
                              {message.seed ? (
                                <p className="mt-2 text-[11px] text-neutral-400">
                                  Seed {message.seed}
                                </p>
                              ) : null}
                            </>
                          ) : null}
                        </>
                      )}
                    </motion.div>
                  ),
                )}
              </AnimatePresence>

              {thinking ? (
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-neutral-500"
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
                    />
                  ))}
                </div>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="relative text-center"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[min(680px,100%)] -translate-x-1/2 -translate-y-1/2 opacity-40"
                style={HALFTONE}
              />
              <div className="relative mb-7 inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/[0.04] px-4 py-1.5 text-xs text-neutral-600 backdrop-blur-md">
                <Sparkles size={13} className="text-neutral-600" />
                <span>The Simplest Creative Agent</span>
              </div>
              <h1 className="relative font-display text-[clamp(2.75rem,8vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-neutral-900">
                Kivvi AI
              </h1>
              <p className="relative mx-auto mt-5 max-w-xl text-sm leading-relaxed text-neutral-500 sm:text-base">
                Describe a scene once. Kivvi turns it into stills, videos and campaigns — the
                whole creative loop in a single prompt.
              </p>
            </motion.div>
          )}

          {references.length > 0 && (
            <div className="mt-4 rounded-xl border border-black/10 bg-neutral-50 p-3">
              <div className="flex flex-wrap items-center gap-2">
                {references.map((ref) => (
                  <div key={ref.url} className="relative">
                    <img
                      src={ref.url}
                      alt={ref.name}
                      className="h-14 w-14 rounded-lg border border-black/10 object-cover"
                    />
                    <button
                      onClick={() => removeReference(ref.url)}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-black/10 bg-white text-[10px] text-neutral-900 hover:bg-black/[0.05]"
                      aria-label={`Remove ${ref.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}

                <div className="ml-auto flex min-w-[180px] flex-1 items-center gap-3 sm:max-w-xs">
                  <label
                    htmlFor="reference-strength"
                    className="whitespace-nowrap text-[11px] font-medium uppercase tracking-wider text-neutral-500"
                  >
                    Strength {Math.round(strength * 100)}%
                  </label>
                  <input
                    id="reference-strength"
                    type="range"
                    min="0.05"
                    max="0.95"
                    step="0.05"
                    value={strength}
                    onChange={(e) => setStrength(Number(e.target.value))}
                    className="w-full accent-[#b3a3f4]"
                  />
                </div>
              </div>
              <p className="mt-2 text-[11px] text-neutral-400">
                The first reference is used as the starting image. A lower
                strength stays closer to the original; higher follows the prompt.
              </p>
            </div>
          )}

          {/* Prompt composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              submitPrompt()
            }}
            className="mt-6 w-full rounded-[26px] border border-black/10 bg-white p-2.5 text-left shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-md sm:mt-8"
          >
            <div className="flex items-start gap-3 px-3 pb-3 pt-2.5">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#c9b6ff] to-[#7fa8c9] text-black">
                <Sparkles size={14} />
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleAddReferences}
              />
              <textarea
                ref={promptRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Tab" && !e.shiftKey) {
                    e.preventDefault()
                    enhancePrompt()
                    return
                  }
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    submitPrompt()
                  }
                }}
                rows={1}
                placeholder="Describe the image you want to create…"
                aria-label="Describe the image you want to create"
                className="max-h-[240px] w-full resize-none overflow-y-auto bg-transparent text-[15px] leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 px-1 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Add reference"
                  className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-neutral-600 transition-colors hover:text-neutral-900"
                >
                  <Plus size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => setPresetsOpen(true)}
                  aria-label="Prompt library"
                  title="Prompt library"
                  className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-neutral-600 transition-colors hover:text-neutral-900"
                >
                  <BookMarked size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPresetNotice("")
                    setSavePresetOpen(true)
                  }}
                  disabled={!prompt.trim()}
                  aria-label="Save prompt"
                  title="Save prompt"
                  className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-neutral-600 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Save size={15} />
                </button>

                <label className="flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.03] px-3 text-xs text-neutral-500">
                  <span className="text-[10px] uppercase tracking-wider">Seed</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={seedInput}
                    onChange={(e) => setSeedInput(e.target.value.replace(/[^\d]/g, ""))}
                    placeholder="random"
                    aria-label="Seed (leave blank for random)"
                    className="w-20 bg-transparent text-xs text-neutral-700 outline-none placeholder:text-neutral-400"
                  />
                </label>

                {models.length > 0 && (
                  <div className="relative flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.03] px-3 text-xs text-neutral-500 transition-colors hover:text-neutral-900">
                    <Layers size={13} />
                    <select
                      value={selectedModelId}
                      onChange={(e) => setSelectedModelId?.(e.target.value)}
                      aria-label="Model"
                      className="max-w-[120px] cursor-pointer appearance-none truncate bg-transparent pr-4 text-xs text-neutral-700 outline-none"
                    >
                      {models.map((m) => (
                        <option key={m.id} value={m.id} className="bg-white text-neutral-900">
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={12}
                      className="pointer-events-none absolute right-2 text-black/35"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setAspect((prev) => (prev === "16:9" ? "1:1" : "16:9"))}
                  aria-pressed={aspect === "16:9"}
                  className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors ${
                    aspect === "16:9"
                      ? "border-black/20 bg-black/[0.06] text-neutral-900"
                      : "border-black/10 bg-black/[0.03] text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <Image size={13} />
                  <span>{aspect}</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isGenerating || thinking || !prompt.trim()}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${
                  isGenerating || thinking || !prompt.trim()
                    ? "cursor-not-allowed bg-black/[0.06] text-black/35"
                    : "bg-[#b3a3f4] text-[#14101f] hover:bg-[#c2b5f7]"
                }`}
              >
                {isGenerating ? "Generating…" : thinking ? "Thinking…" : "Generate"}
              </button>
            </div>
          </form>
        </div>

        {/* Gallery stays out of the way once the conversation starts */}
        {messages.length === 0 && (
          <>
        {/* Image label */}
        <div className="mt-10 flex items-center gap-2 text-neutral-500 text-sm">
          <Image className="size-4" />
          <span>Image</span>
        </div>

        {/* Creative Styles & Showcase */}
        <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <Sparkles className="text-purple" size={20} />
              <div>
                <h2 className="font-display font-bold text-base text-neutral-900 tracking-tight">Creative Styles & Showcase</h2>
                <span className="inline-flex items-center rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">Trending</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {showcaseCards.map((card) => (
              <div
                key={card.title}
                className="group relative rounded-xl border border-black/10 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col"
              >
                <div
                  className="relative h-40 sm:h-48 w-full overflow-hidden"
                  style={{ background: "linear-gradient(135deg, #1e0f3a, #6b21a8)" }}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none"
                    }}
                  />
                  <span className="absolute top-3 left-3 px-2 py-1 rounded-md bg-background/85 text-purple text-[10px] font-bold shadow-sm backdrop-blur-sm uppercase tracking-wider">
                    {card.badge}
                  </span>
                </div>

                <div className="p-3 flex flex-col flex-1 justify-between">
                  <div className="flex flex-col gap-1">
                    <p className="font-bold text-sm text-neutral-900 line-clamp-1">{card.title}</p>
                    <p className="text-xs text-neutral-500 line-clamp-2">{card.desc}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[10px] text-neutral-500 font-medium uppercase tracking-wider hidden sm:inline">Aspect {card.aspect}</span>
                    <button
                      onClick={() => {
                        setPrompt(card.desc)
                        requestAnimationFrame(() => {
                          promptRef.current?.focus()
                          promptRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
                        })
                      }}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-bold bg-[#b3a3f4] text-[#14101f] hover:bg-[#c2b5f7] px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <span className="material-symbols-outlined">draw</span>
                      <span>Try prompt</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pro Tip banner */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-black/10 bg-neutral-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple flex items-center justify-center shrink-0">
              <Sparkles className="text-[#14101f]" size={16} />
            </div>
            <div>
              <p className="font-bold text-sm text-neutral-900">Pro Tip: Tab to auto-enhance prompt</p>
              <p className="text-xs text-neutral-500">Type any rough concept and press Tab to optimize lighting, camera parameters, and realism automatically.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:flex text-[10px] text-neutral-500 font-medium items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-status-success">bolt</span> Fast latency: under 1.2s
            </span>
            <button
              onClick={() => setGuideOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-purple text-ink text-xs font-bold hover:bg-purple-deep transition-colors"
            >
              View guide
            </button>
          </div>
        </div>
          </>
        )}

      </div>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Studio quick guide"
        description="Everything you need to get a strong first result."
        className="max-w-lg"
      >
        <ol className="space-y-4 text-sm text-foreground">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple/15 text-[11px] font-bold text-purple">
              1
            </span>
            <div>
              <p className="font-semibold">Auto-enhance with Tab</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Type a rough idea, then press <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] text-foreground">Tab</kbd>{" "}
                to add cinematic lighting, detail, and realism automatically.
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple/15 text-[11px] font-bold text-purple">
              2
            </span>
            <div>
              <p className="font-semibold">Add reference images</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Use the <span className="text-foreground">+</span> button to
                attach a reference image and restyle it. The strength slider
                controls how far the result moves from the reference.
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple/15 text-[11px] font-bold text-purple">
              3
            </span>
            <div>
              <p className="font-semibold">Style &amp; aspect ratio</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Tap <span className="text-foreground">Epicrealism</span> to append
                a style, and toggle <span className="text-foreground">16:9</span>{" "}
                for widescreen output. Press Enter to generate, Shift+Enter for a
                new line.
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple/15 text-[11px] font-bold text-purple">
              4
            </span>
            <div>
              <p className="font-semibold">Pick the right model</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Choose a model from the selector under the prompt to match the
                style and speed you need.
              </p>
            </div>
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setGuideOpen(false)}
          className="btn-primary mt-6 w-full justify-center py-2.5 text-ink"
        >
          Got it
        </button>
      </Modal>

      <Modal
        open={presetsOpen}
        onClose={() => setPresetsOpen(false)}
        title="Prompt library"
        description="Reuse a saved prompt and its settings."
        className="max-w-lg"
      >
        {presets.length === 0 ? (
          <p className="text-sm text-muted">
            No saved prompts yet. Write a prompt, then use the save button in the
            composer.
          </p>
        ) : (
          <ul className="max-h-[420px] space-y-2 overflow-y-auto">
            {presets.map((preset) => (
              <li
                key={preset.id}
                className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3"
              >
                <button
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-semibold text-foreground">
                    {preset.name}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                    {preset.prompt}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-subtle">
                    {preset.width}×{preset.height} · {preset.steps} steps
                    {preset.seed ? ` · seed ${preset.seed}` : ""}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => deletePreset(preset.id)}
                  aria-label={`Delete ${preset.name}`}
                  className="mt-1 text-subtle transition-colors hover:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <Modal
        open={savePresetOpen}
        onClose={() => setSavePresetOpen(false)}
        title="Save prompt"
        description="Store this prompt with its current settings."
        className="max-w-md"
      >
        <label className="field-label" htmlFor="preset-name">
          Name
        </label>
        <input
          id="preset-name"
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          placeholder={prompt.slice(0, 40) || "Preset name"}
          className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-blue"
        />
        <p className="mt-2 line-clamp-2 text-xs text-muted">{prompt}</p>
        {presetNotice && (
          <p className="mt-3 text-xs text-red-500" role="status">
            {presetNotice}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setSavePresetOpen(false)}
            className="rounded-full border border-border px-4 py-2 text-sm text-muted hover:bg-white/5 hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveCurrentPreset}
            disabled={presetBusy || !prompt.trim()}
            className="rounded-full bg-[#b3a3f4] px-5 py-2 text-sm font-semibold text-[#14101f] hover:bg-[#c2b5f7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {presetBusy ? "Saving…" : "Save"}
          </button>
        </div>
      </Modal>
    </motion.div>
  )
}

const FLOW_TEMPLATES = [
  {
    icon: <Sparkles className="text-purple" size={20} />,
    title: "Prompt → Image",
    desc: "Turn a text prompt into stunning AI-generated artwork in one step.",
    starter: "A cinematic portrait of a forgotten explorer standing in a bioluminescent forest, volumetric light, 8k",
    tag: "Basic",
    implemented: true,
  },
  {
    icon: <Image className="text-purple" size={20} />,
    title: "Image → Image",
    desc: "Upload a reference image and restyle it with a new prompt.",
    starter: "Restyle the reference image as a surreal oil painting with dramatic chiaroscuro lighting",
    tag: "Popular",
    implemented: true,
  },
  {
    icon: <Zap className="text-purple" size={20} />,
    title: "Batch Generate",
    desc: "Generate up to 4 variations of a prompt in a single run.",
    starter: "A minimalist Nordic pavilion cantilevered over a still lake at dawn, architectural photography",
    tag: "Pro",
    implemented: true,
  },
  {
    icon: <Workflow className="text-purple" size={20} />,
    title: "Style Mixer",
    desc: "Blend two creative styles into one unique visual output.",
    starter: "Blend art deco geometry with cyberpunk neon in a floating cityscape, highly detailed concept art",
    tag: "New",
    implemented: false,
  },
]

const FlowsSection = ({ onUseFlow }) => (
  <motion.div className="flex-1 lg:pl-72 flex flex-col overflow-y-auto bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
    <header className="px-4 sm:px-8 py-5 border-b border-black/10 bg-white z-20 shrink-0 sticky top-0 flex items-center justify-between">
      <h1 className="font-display font-bold text-xl sm:text-2xl text-neutral-900">Flows</h1>
    </header>
    <div className="px-4 sm:px-8 py-8 sm:py-12 flex-1">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-display font-bold text-lg text-neutral-900 mb-1">Automation flows</h2>
        <p className="text-sm text-neutral-500 mb-6">Chain steps together to build repeatable creative pipelines.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FLOW_TEMPLATES.map((flow) => (
            <div
              key={flow.title}
              className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-lavender flex items-center justify-center">
                  {flow.icon}
                </div>
                <span className="inline-flex items-center rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">{flow.tag}</span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-neutral-900">{flow.title}</h3>
                <p className="text-xs text-neutral-500 mt-1">{flow.desc}</p>
              </div>
              <button
                onClick={() => onUseFlow?.(flow.starter)}
                disabled={!flow.implemented}
                className="mt-auto inline-flex items-center gap-1 self-start text-xs font-bold bg-[#b3a3f4] text-[#14101f] hover:bg-[#c2b5f7] px-3 py-1.5 rounded-lg transition-colors disabled:cursor-not-allowed disabled:bg-black/[0.06] disabled:text-neutral-400"
              >
                {flow.implemented ? "Use flow" : "Coming soon"}
                {flow.implemented && <ArrowRight size={12} />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
)

const DEFAULT_PREFS = {
  autoEnhance: true,
  emailNotifications: false,
  saveToGallery: true,
}

const SettingsSection = () => {
  const { user, logout, checkAuth } = useAuth()
  const navigate = useNavigate()
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [savingPref, setSavingPref] = useState(null)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    if (user?.settings) {
      setPrefs((prev) => ({ ...prev, ...user.settings }))
    }
  }, [user?.settings])

  const togglePref = async (key) => {
    const nextValue = !prefs[key]
    const previous = prefs
    setPrefs((p) => ({ ...p, [key]: nextValue }))
    setSavingPref(key)
    setNotice("")
    try {
      await api.patch("/user/me/settings", { [key]: nextValue })
      await checkAuth()
      setNotice("Preferences saved.")
    } catch (error) {
      setPrefs(previous)
      setNotice("Could not save preferences. Try again.")
    } finally {
      setSavingPref(null)
    }
  }

  const prefItems = [
    { key: "autoEnhance", label: "Auto-enhance prompt", desc: "Optimize lighting, camera and realism automatically." },
    { key: "emailNotifications", label: "Email notifications", desc: "Get notified when a generation completes." },
    { key: "saveToGallery", label: "Auto-save to gallery", desc: "Store every generated image in your gallery." },
  ]

  return (
    <motion.div className="flex-1 lg:pl-72 flex flex-col overflow-y-auto bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <header className="px-4 sm:px-8 py-5 border-b border-black/10 bg-white z-20 shrink-0 sticky top-0 flex items-center justify-between">
        <h1 className="font-display font-bold text-xl sm:text-2xl text-neutral-900">Settings</h1>
      </header>

      <div className="px-4 sm:px-8 py-8 sm:py-12 flex-1">
        <div className="max-w-2xl mx-auto flex flex-col gap-4">
          {/* Profile */}
          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <h2 className="font-display font-bold text-base text-neutral-900 mb-4">Profile</h2>
            <div className="flex items-center gap-4">
              <UserAvatar user={user} size={48} />
              <div className="min-w-0">
                <p className="font-semibold text-sm text-neutral-900 truncate">{user?.username || "Studio Creative"}</p>
                <p className="text-xs text-neutral-500 truncate flex items-center gap-1">
                  <Mail size={12} /> {user?.email || "user@gmail.com"}
                </p>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <h2 className="font-display font-bold text-base text-neutral-900 mb-4">Preferences</h2>
            <div className="flex flex-col divide-y divide-black/10">
              {prefItems.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                    <p className="text-xs text-neutral-500">{item.desc}</p>
                  </div>
                  <button
                    onClick={() => togglePref(item.key)}
                    disabled={savingPref === item.key}
                    className={`relative w-10 h-5 rounded-full transition-colors shrink-0 disabled:opacity-60 ${
                      prefs[item.key] ? "bg-purple" : "bg-border"
                    }`}
                    aria-label={`Toggle ${item.label}`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        prefs[item.key] ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
            {notice && (
              <p className="mt-3 text-xs text-neutral-500" role="status">
                {notice}
              </p>
            )}
          </div>

          {/* Account */}
          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <h2 className="font-display font-bold text-base text-neutral-900 mb-4">Account</h2>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-neutral-900">
                <Shield size={16} className="text-purple" />
                Session secured with JWT tokens
              </div>
              <button
                type="button"
                onClick={async () => {
                  await logout()
                  navigate("/login")
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/30 text-xs font-bold text-red-600 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={12} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const AccountSection = () => {
  const { user, logout, checkAuth } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState(user?.username || "")
  const [email, setEmail] = useState(user?.email || "")
  const [avatar, setAvatar] = useState(
    user?.avatar && user.avatar !== "/assets/avatars/default.png" ? user.avatar : "",
  )
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileNotice, setProfileNotice] = useState("")
  const [profileError, setProfileError] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPasswordField] = useState("")
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordNotice, setPasswordNotice] = useState("")
  const [passwordError, setPasswordError] = useState("")

  useEffect(() => {
    setUsername(user?.username || "")
    setEmail(user?.email || "")
    setAvatar(
      user?.avatar && user.avatar !== "/assets/avatars/default.png" ? user.avatar : "",
    )
  }, [user?.username, user?.email, user?.avatar])

  const handleUpdateProfile = async () => {
    setProfileBusy(true)
    setProfileNotice("")
    setProfileError("")
    try {
      await api.patch("/user/me", { username, email, ...(avatar && { avatar }) })
      await checkAuth()
      setProfileNotice("Profile saved.")
      window.setTimeout(() => setProfileNotice(""), 3000)
    } catch (error) {
      setProfileError(error.response?.data?.error?.message || "Failed to update profile")
    } finally {
      setProfileBusy(false)
    }
  }

  const handleChangePassword = async () => {
    setChangingPassword(true)
    setPasswordError("")
    setPasswordNotice("")
    try {
      await api.patch("/user/me/password", { currentPassword, newPassword })
      setPasswordNotice("Password changed.")
      setCurrentPassword("")
      setNewPasswordField("")
      window.setTimeout(() => setPasswordNotice(""), 3000)
    } catch (error) {
      setPasswordError(
        error.response?.data?.error?.message || "Failed to change password",
      )
    } finally {
      setChangingPassword(false)
    }
  }

  const cardClass = "rounded-2xl border border-black/10 bg-white p-6 shadow-sm"
  const inputClass =
    "mt-2 w-full rounded-xl border border-black/10 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-purple"

  return (
    <motion.div className="flex-1 lg:pl-72 flex flex-col overflow-y-auto bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <header className="px-4 sm:px-8 py-5 border-b border-black/10 bg-white z-20 shrink-0 sticky top-0 flex items-center justify-between">
        <h1 className="font-display font-bold text-xl sm:text-2xl text-neutral-900">Account Management</h1>
      </header>

      <div className="px-4 sm:px-8 py-8 sm:py-12 flex-1">
        <div className="max-w-2xl mx-auto flex flex-col gap-4">
          {/* Profile card */}
          <div className={cardClass}>
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <UserAvatar user={{ ...user, username, avatar }} size={56} />
                <button
                  type="button"
                  onClick={() => document.getElementById("account-avatar")?.focus()}
                  aria-label="Edit avatar"
                  className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#b3a3f4] text-[#14101f] shadow-sm transition-colors hover:bg-[#c2b5f7]"
                >
                  <Pencil size={12} />
                </button>
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-neutral-900 truncate">
                  {username || "Studio Creative"}
                </p>
                <p className="text-xs text-neutral-500 truncate flex items-center gap-1">
                  <Mail size={12} /> {email || "user@gmail.com"}
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-400">
                  Member since{" "}
                  {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                    new Date(user?.createdAt || Date.now()),
                  )}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-neutral-700" htmlFor="account-username">
                  Username
                </label>
                <input
                  id="account-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-700" htmlFor="account-email">
                  Email
                </label>
                <input
                  id="account-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-neutral-700" htmlFor="account-avatar">
                  Avatar URL
                </label>
                <input
                  id="account-avatar"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://…"
                  className={inputClass}
                />
              </div>
            </div>

            {profileNotice && (
              <p className="mt-3 text-xs text-green-600" role="status">{profileNotice}</p>
            )}
            {profileError && (
              <p className="mt-3 text-xs text-red-600" role="alert">{profileError}</p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleUpdateProfile}
                disabled={profileBusy || !username.trim() || !email.trim()}
                className="rounded-full bg-[#b3a3f4] px-5 py-2 text-sm font-semibold text-[#14101f] hover:bg-[#c2b5f7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {profileBusy ? "Saving…" : "Save profile"}
              </button>
            </div>
          </div>

          {/* Password card */}
          <div className={cardClass}>
            <h2 className="font-display font-bold text-base text-neutral-900 mb-4">Change password</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-neutral-700" htmlFor="account-current-password">
                  Current password
                </label>
                <input
                  id="account-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-700" htmlFor="account-new-password">
                  New password
                </label>
                <input
                  id="account-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPasswordField(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {passwordNotice && (
              <p className="mt-3 text-xs text-green-600" role="status">{passwordNotice}</p>
            )}
            {passwordError && (
              <p className="mt-3 text-xs text-red-600" role="alert">{passwordError}</p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={changingPassword || !currentPassword || !newPassword}
                className="rounded-full bg-[#b3a3f4] px-5 py-2 text-sm font-semibold text-[#14101f] hover:bg-[#c2b5f7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {changingPassword ? "Updating…" : "Update password"}
              </button>
            </div>
          </div>

          {/* Session / danger zone */}
          <div className={cardClass}>
            <h2 className="font-display font-bold text-base text-neutral-900 mb-4">Account</h2>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={async () => {
                  if (confirm("Are you sure you want to delete your account?")) {
                    await logout()
                    navigate("/login")
                  }
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 px-4 py-3 text-left text-red-600 transition-colors hover:bg-red-500/10"
              >
                <Trash2 size={16} />
                <span className="flex-1 text-sm font-medium">Delete account</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout()
                  navigate("/login")
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-black/10 px-4 py-3 text-left text-neutral-900 transition-colors hover:bg-black/[0.04]"
              >
                <LogOut size={16} />
                <span className="flex-1 text-sm font-medium">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

/** All generated images, shown inside the studio. */
const GallerySection = () => {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)

  const loadGallery = async () => {
    try {
      const response = await api.get("/gallery", { params: { page: 1, limit: 100 } })
      const data = response.data
      if (data.success) setImages(data.data.images || [])
    } catch (error) {
      console.error("Failed to load gallery:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGallery()
  }, [])

  const handleDelete = async (imageId) => {
    if (!confirm("Are you sure you want to delete this image?")) return
    try {
      await api.delete(`/gallery/${imageId}`)
      setImages((prev) => prev.filter((img) => img.id !== imageId))
    } catch (error) {
      console.error("Failed to delete image:", error)
    }
  }

  return (
    <motion.div className="flex-1 lg:pl-72 flex flex-col overflow-y-auto bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <header className="px-4 sm:px-8 py-5 border-b border-black/10 bg-white z-20 shrink-0 sticky top-0 flex items-center justify-between">
        <h1 className="font-display font-bold text-xl sm:text-2xl text-neutral-900">Gallery</h1>
      </header>
      <div className="px-4 sm:px-8 py-8 sm:py-12 flex-1">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display font-bold text-lg text-neutral-900 mb-1">All your images</h2>
          <p className="text-sm text-neutral-500 mb-6">Every image you generated, in one place.</p>

          {loading ? (
            <p className="text-xs text-neutral-400">Loading images…</p>
          ) : images.length === 0 ? (
            <div className="rounded-2xl border border-black/10 bg-neutral-50 p-8 text-center">
              <p className="text-sm text-neutral-900">No images yet.</p>
              <p className="mt-1 text-xs text-neutral-500">
                Go to Studio and generate your first image.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="group rounded-2xl border border-black/10 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-square overflow-hidden bg-neutral-100">
                    <img
                      src={resolveAssetUrl(image.imageUrl)}
                      alt={image.generation?.prompt?.substring(0, 50) || "Generated image"}
                      width={image.width || 512}
                      height={image.height || 512}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-medium text-neutral-900 truncate">
                      {image.generation?.prompt?.substring(0, 50) || "Untitled"}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          window.open(resolveAssetUrl(image.imageUrl), "_blank", "noopener,noreferrer")
                        }
                        className="text-[11px] font-semibold uppercase tracking-wider text-purple hover:underline"
                      >
                        View
                      </button>
                      <div className="flex items-center gap-2">
                        <a
                          href={resolveAssetUrl(`${image.imageUrl}?download=1`)}
                          download
                          aria-label="Download image"
                          className="text-neutral-400 hover:text-neutral-900"
                        >
                          <Download size={14} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(image.id)}
                          aria-label="Delete image"
                          className="text-neutral-400 hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

/** Studio root page: sidebar + main content with section switching (no route change). */
const StudioPage = ({
  pinnedKeys = [],
  prompt = "",
  setPrompt,
  generate,
  isGenerating,
  generationStatus,
  generationId = null,
  generationSeed = null,
  queuePosition = null,
  images = [],
  models = [],
  selectedModelId = "",
  setSelectedModelId,
}) => {
  const [activeSection, setActiveSection] = useState("studio")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Header hamburger opens the mobile sidebar via a window event
  useEffect(() => {
    const openHandler = () => setSidebarOpen(true)
    window.addEventListener("open-studio-sidebar", openHandler)
    return () => window.removeEventListener("open-studio-sidebar", openHandler)
  }, [])

  const renderSection = () => {
    switch (activeSection) {
      case "gallery":
        return <GallerySection />
      case "account":
        return <AccountSection />
      case "flows":
        return (
          <FlowsSection
            onUseFlow={(starter) => {
              setPrompt?.(starter)
              setActiveSection("studio")
            }}
          />
        )
      case "settings":
        return <SettingsSection />
      default:
        return (
          <StudioSection
            prompt={prompt}
            setPrompt={setPrompt}
            generate={generate}
            models={models}
            selectedModelId={selectedModelId}
            setSelectedModelId={setSelectedModelId}
            isGenerating={isGenerating}
            generationStatus={generationStatus}
            generationId={generationId}
            generationSeed={generationSeed}
            queuePosition={queuePosition}
            images={images}
          />
        )
    }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <StudioSidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />
      <AnimatePresence>
        {renderSection()}
      </AnimatePresence>
    </div>
  )
}

export { StudioSidebar, StudioPage as StudioLayout }
