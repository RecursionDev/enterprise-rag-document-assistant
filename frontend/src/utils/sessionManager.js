const SESSION_KEY = 'rag_workspace_session'
const THEME_COOKIE = 'rag_theme'
const SESSION_TIMEOUT = 30 * 60 * 1000

const ALLOWED_VIEWS = [
  'chat', 'documents', 'upload',
  'history', 'privacy', 'terms'
]

export function setCookie(name, value, days = 365) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''

  document.cookie =
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}` +
    `; Max-Age=${days * 86400}; Path=/; SameSite=Strict${secure}`
}

export function getCookie(name) {
  const prefix = encodeURIComponent(name) + '='

  const cookie = document.cookie
    .split('; ')
    .find(item => item.startsWith(prefix))

  try {
    return cookie
      ? decodeURIComponent(cookie.slice(prefix.length))
      : null
  } catch {
    return null
  }
}

export function getSession() {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(SESSION_KEY) || 'null'
    )

    if (
      saved?.id &&
      Date.now() - saved.lastActive < SESSION_TIMEOUT
    ) {
      return saved
    }
  } catch {
    // Create a fresh session.
  }

  const session = {
    id: crypto.randomUUID(),
    activeView: 'chat',
    createdAt: Date.now(),
    lastActive: Date.now()
  }

  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session)
  )

  return session
}

export function updateSession(updates = {}) {
  const session = {
    ...getSession(),
    ...updates,
    lastActive: Date.now()
  }

  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session)
  )

  return session
}

export function getSavedView() {
  const view = getSession().activeView
  return ALLOWED_VIEWS.includes(view) ? view : 'chat'
}

export function saveTheme(theme) {
  if (theme === 'light' || theme === 'dark') {
    setCookie(THEME_COOKIE, theme)
  }
}

export function getSavedTheme() {
  const theme = getCookie(THEME_COOKIE)

  return theme === 'light' || theme === 'dark'
    ? theme
    : null
}

export function resetSession() {
  sessionStorage.removeItem(SESSION_KEY)
}
