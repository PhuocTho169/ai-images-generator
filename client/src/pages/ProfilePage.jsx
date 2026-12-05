import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { useNavigate } from "react-router-dom"
import api from "../services"

const ProfilePage = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState(user?.username || "")
  const [email, setEmail] = useState(user?.email || "")
  const [avatar, setAvatar] = useState(user?.avatar || "/assets/avatars/default.png")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPasswordField] = useState("")
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordChangeError, setPasswordChangeError] = useState("")
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false)

  const handleUpdateProfile = async () => {
    try {
      await api.patch("/user/me", { username, email, avatar })
    } catch (err) {
      setPasswordChangeError(err.response?.data?.error?.message || "Failed to update profile")
    }
  }

  const handleChangePassword = async () => {
    setChangingPassword(true)
    setPasswordChangeError("")
    setPasswordChangeSuccess(false)

    try {
      const response = await api.patch("/user/me/password", {
        currentPassword,
        newPassword,
      })

      const data = response.data
      if (data.success) {
        setPasswordChangeSuccess(true)
        setCurrentPassword("")
        setNewPasswordField("")
        // Clear success state shortly after
        setTimeout(() => setPasswordChangeSuccess(false), 3000)
      } else {
        setPasswordChangeError(data.error?.message || "Failed to change password")
      }
    } catch (err) {
      setPasswordChangeError(err.response?.data?.error?.message || err.message || "Failed to change password")
    } finally {
      setChangingPassword(false)
    }
  }

  const noticeBox = "bg-lavender border border-purple/40 text-purple-deep rounded-sm p-4 mb-4 text-xs font-medium uppercase tracking-wider"

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <span className="eyebrow">CURATOR'S DESK</span>
          <h2 className="section-title mt-2">ACCOUNT.</h2>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Left ” Profile & Security */}
        <div className="space-y-8">
          <div className="panel p-6 flex flex-col items-center text-center">
            <div className="relative">
              <img
                src={avatar}
                alt="User avatar"
                className="w-28 h-28 rounded-full object-cover border-2 border-border"
              />
              <button
                type="button"
                aria-label="Change avatar"
                onClick={() => {
                  const nextAvatar = window.prompt("Enter a new avatar URL:", avatar)
                  if (nextAvatar) setAvatar(nextAvatar)
                }}
                className="btn absolute -bottom-2 -right-2 rounded-full w-8 h-8 text-xs bg-gradient-to-r from-blue to-purple text-ink"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                </svg>
              </button>
            </div>
            <h3 className="font-sans text-xl text-foreground font-semibold tracking-tight mt-4">{username}</h3>
            <p className="text-muted text-xs mt-1">{email}</p>
            <p className="text-subtle text-xs mt-1 uppercase tracking-wider">
              Member since{" "}
              {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                new Date(user?.createdAt || Date.now()),
              )}
            </p>

            <button onClick={handleUpdateProfile} className="btn-secondary px-6 py-2.5 mt-6">
              Save Profile
            </button>
          </div>

          {/* Change Password */}
          <div className="panel p-6">
            <span className="eyebrow block mb-4">SECURITY</span>
            <h3 className="font-sans text-lg text-foreground font-semibold tracking-tight mb-4">Change Password</h3>

            {passwordChangeSuccess && (
              <div className={noticeBox}>
                Password changed successfully.
              </div>
            )}

            {passwordChangeError && (
              <div className={noticeBox}>{passwordChangeError}</div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="field-label" htmlFor="profile-current-password">Current Password</label>
                <input
                  id="profile-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="field-input"
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="profile-new-password">New Password</label>
                <input
                  id="profile-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPasswordField(e.target.value)}
                  className="field-input"
                  required
                />
              </div>
            </div>

            <button
              onClick={handleChangePassword}
              disabled={changingPassword || !currentPassword || !newPassword}
              className="btn-primary w-full justify-center py-3.5 text-ink"
            >
              {changingPassword ? "Updating…" : "Update Password"}
            </button>
          </div>
        </div>

        {/* Right ” Account Settings */}
        <div className="panel p-6">
          <span className="eyebrow block mb-4">SETTINGS</span>
          <h3 className="font-sans text-lg text-foreground font-semibold tracking-tight mb-4">Account Settings</h3>
          <div className="space-y-4">
            {/* Delete Account */}
            <button
              type="button"
              onClick={async () => {
                if (confirm("Are you sure you want to delete your account?")) {
                  await logout()
                  navigate("/")
                }
              }}
              className="w-full flex items-center gap-3 p-4 rounded-sm border border-border text-muted hover:border-purple-deep hover:text-purple-deep transition-colors text-left"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4" />
              </svg>
              <span className="text-xs font-semibold uppercase tracking-wider">Delete Account</span>
            </button>

            {/* Sign Out */}
            <button
              type="button"
              onClick={async () => {
                await logout()
                navigate("/")
              }}
              className="w-full flex items-center justify-between p-4 rounded-sm border border-border text-foreground hover:border-blue hover:text-blue transition-colors"
            >
              <span className="text-xs font-semibold uppercase tracking-wider">Sign Out</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" />
              </svg>
            </button>
          </div>

          <p className="text-subtle text-xs uppercase tracking-widest mt-8 border-t border-border pt-6">
            COMPUTATIONAL RESEARCH // EXP.001
          </p>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage

