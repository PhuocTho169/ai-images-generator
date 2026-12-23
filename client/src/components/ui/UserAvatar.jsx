import { useEffect, useState } from "react"

// The Prisma default points to a file that does not ship with the client.
const BROKEN_DEFAULTS = new Set(["/assets/avatars/default.png"])

/**
 * Shows the user's avatar image (for example the Google account photo) and
 * falls back to their initial when the URL is missing or fails to load.
 */
const UserAvatar = ({ user, size = 28, className = "" }) => {
  const src = user?.avatar
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const letter = (user?.username?.[0] || user?.email?.[0] || "K").toUpperCase()
  const showImage = Boolean(src) && !BROKEN_DEFAULTS.has(src) && !failed

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-200 font-semibold text-neutral-700 ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.4)) }}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{letter}</span>
      )}
    </span>
  )
}

export default UserAvatar
