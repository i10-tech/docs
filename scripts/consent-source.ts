import { hosted, init, type ConsentClient } from "@c15t/browser/headless"

const CATEGORIES = [
  ["functionality", "Functional", "Remember optional settings on this site."],
  [
    "measurement",
    "Measurement",
    "Help us understand which pages and features people use.",
  ],
  ["marketing", "Marketing", "Measure how well advertising works."],
] as const

type CategoryName = (typeof CATEGORIES)[number][0]

const STYLE = `
.i10-c15t-root {
  --c-bg: #ffffff;
  --c-fg: #09090b;
  --c-muted: #52525b;
  --c-border: #e4e4e7;
  --c-btn-bg: #18181b;
  --c-btn-fg: #fafafa;
  --c-btn-sec-bg: #f4f4f5;
  --c-btn-sec-fg: #18181b;
  --c-danger: #dc2626;
  --c-shadow: 0 12px 32px rgb(0 0 0 / 0.14);
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--c-fg);
}
.i10-c15t-root[data-theme="dark"] {
  --c-bg: #18181b;
  --c-fg: #fafafa;
  --c-muted: #a1a1aa;
  --c-border: #27272a;
  --c-btn-bg: #fafafa;
  --c-btn-fg: #09090b;
  --c-btn-sec-bg: #27272a;
  --c-btn-sec-fg: #fafafa;
  --c-danger: #f87171;
  --c-shadow: 0 16px 40px rgb(0 0 0 / 0.5);
}
.i10-c15t-banner {
  position: fixed;
  z-index: 9999;
  inset-inline-start: 16px;
  bottom: max(16px, env(safe-area-inset-bottom));
  width: min(25rem, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  overflow: auto;
  padding: 20px;
  display: grid;
  gap: 12px;
  background: var(--c-bg);
  color: var(--c-muted);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  box-shadow: var(--c-shadow);
  box-sizing: border-box;
}
.i10-c15t-banner[hidden],
.i10-c15t-backdrop[hidden] {
  display: none;
}
.i10-c15t-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgb(0 0 0 / 0.55);
}
.i10-c15t-dialog {
  width: min(28rem, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  overflow: auto;
  padding: 20px;
  display: grid;
  gap: 12px;
  background: var(--c-bg);
  color: var(--c-muted);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  box-shadow: var(--c-shadow);
  box-sizing: border-box;
}
.i10-c15t-dialog:focus {
  outline: none;
}
.i10-c15t-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--c-fg);
}
.i10-c15t-heading h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}
.i10-c15t-root p {
  margin: 0;
}
.i10-c15t-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.i10-c15t-links a {
  color: var(--c-muted);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.i10-c15t-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
  gap: 8px;
}
.i10-c15t-btn {
  appearance: none;
  border: 1px solid var(--c-border);
  border-radius: 8px;
  padding: 8px 12px;
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  background: var(--c-btn-bg);
  color: var(--c-btn-fg);
}
.i10-c15t-btn[data-variant="secondary"] {
  background: var(--c-btn-sec-bg);
  color: var(--c-btn-sec-fg);
}
.i10-c15t-btn[data-variant="ghost"] {
  background: transparent;
  color: var(--c-muted);
  border-color: transparent;
  padding: 4px 8px;
}
.i10-c15t-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.i10-c15t-btn:focus-visible,
.i10-c15t-links a:focus-visible,
.i10-c15t-item input:focus-visible {
  outline: 2px solid var(--c-fg);
  outline-offset: 2px;
}
.i10-c15t-item {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: start;
  gap: 10px;
  color: var(--c-fg);
}
.i10-c15t-item input {
  margin-top: 3px;
  width: 16px;
  height: 16px;
  accent-color: var(--c-fg);
}
.i10-c15t-item strong {
  display: block;
  font-weight: 500;
}
.i10-c15t-item span {
  display: block;
  color: var(--c-muted);
  font-size: 13px;
}
.i10-c15t-error {
  color: var(--c-danger);
}
`

declare global {
  interface Window {
    __i10Consent?: ConsentClient
  }
}

function backendUrlForHost(hostname: string) {
  return hostname.toLowerCase() === "docs.i10.tech"
    ? "https://api.i10.tech/consent"
    : "https://api-staging.i10.tech/consent"
}

function isDarkTheme() {
  const root = document.documentElement
  if (root.classList.contains("dark") || root.dataset.theme === "dark") return true
  if (root.classList.contains("light") || root.dataset.theme === "light") return false
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: Record<string, string>,
  text?: string,
) {
  const node = document.createElement(tag)
  if (props) {
    for (const [key, value] of Object.entries(props)) node.setAttribute(key, value)
  }
  if (text !== undefined) node.textContent = text
  return node
}

function policiesNode() {
  const p = el("p", { class: "i10-c15t-links" })
  p.append(
    el("a", { href: "https://i10.tech/legal/privacy" }, "Privacy policy"),
    el("a", { href: "https://i10.tech/legal/cookies" }, "Cookie policy"),
  )
  return p
}

function getDeepActiveElement(): HTMLElement | null {
  let active: Element | null = document.activeElement
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement
  }
  return active instanceof HTMLElement ? active : null
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (node) => !node.hidden && node.getClientRects().length > 0,
  )
}

function mount() {
  if (typeof window === "undefined" || window.__i10Consent) return

  const backendURL = backendUrlForHost(window.location.hostname)
  const client = init({
    mode: hosted({ backendURL }),
    consentCategories: ["necessary", ...CATEGORIES.map(([name]) => name)],
    storageConfig: { storageKey: "__Host-c15t" },
    reloadOnConsentRevoked: false,
    // @c15t/browser 3.3.0 forwards prefetch.journey to the core runtime, not top-level journey.
    prefetch: { journey: null },
  })
  window.__i10Consent = client

  const host = el("div", { "data-i10-consent": "" })
  const shadow = host.attachShadow({ mode: "open" })
  const style = el("style")
  style.textContent = STYLE
  const root = el("div", { class: "i10-c15t-root" })
  shadow.append(style, root)

  const syncTheme = () => {
    root.setAttribute("data-theme", isDarkTheme() ? "dark" : "light")
  }
  syncTheme()
  new MutationObserver(syncTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  })

  // Banner
  const banner = el("section", {
    class: "i10-c15t-banner",
    "aria-label": "Cookies",
    hidden: "",
  })
  const bannerHead = el("div", { class: "i10-c15t-heading" })
  const bannerClose = el(
    "button",
    {
      type: "button",
      class: "i10-c15t-btn",
      "data-variant": "ghost",
      "aria-label": "Close cookie banner",
    },
    "x",
  )
  bannerHead.append(el("h2", undefined, "Cookies on i10"), bannerClose)
  const bannerError = el(
    "p",
    { role: "alert", class: "i10-c15t-error", hidden: "" },
    "We couldn't save your choices on our server. Check your cookie settings and try again.",
  )
  const bannerActions = el("div", { class: "i10-c15t-actions" })
  const bannerReject = el("button", { type: "button", class: "i10-c15t-btn" }, "Reject all")
  const bannerAccept = el("button", { type: "button", class: "i10-c15t-btn" }, "Accept all")
  bannerActions.append(bannerReject, bannerAccept)
  const bannerChoose = el(
    "button",
    {
      type: "button",
      class: "i10-c15t-btn",
      "data-variant": "secondary",
      "aria-haspopup": "dialog",
    },
    "Choose cookies",
  )
  banner.append(
    bannerHead,
    el(
      "p",
      undefined,
      "We use necessary cookies for sign-in and security. You can choose whether to allow functional, measurement and marketing cookies.",
    ),
    policiesNode(),
    bannerError,
    bannerActions,
    bannerChoose,
  )

  // Dialog
  const backdrop = el("div", { class: "i10-c15t-backdrop", hidden: "" })
  const dialog = el("div", {
    class: "i10-c15t-dialog",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "i10-c15t-dialog-title",
    tabindex: "-1",
  })
  const dialogHead = el("div", { class: "i10-c15t-heading" })
  const dialogClose = el(
    "button",
    {
      type: "button",
      class: "i10-c15t-btn",
      "data-variant": "ghost",
      "aria-label": "Close dialog",
    },
    "x",
  )
  dialogHead.append(
    el("h2", { id: "i10-c15t-dialog-title" }, "Cookie settings"),
    dialogClose,
  )

  const necessaryLabel = el("label", { class: "i10-c15t-item" })
  const necessaryInput = el("input", { type: "checkbox", checked: "", disabled: "" })
  const necessaryCopy = el("div")
  necessaryCopy.append(
    el("strong", undefined, "Necessary"),
    el(
      "span",
      undefined,
      "Keep you signed in, protect your account and remember your cookie choices. We use a device identifier and your time zone to detect abuse.",
    ),
  )
  necessaryLabel.append(necessaryInput, necessaryCopy)

  const inputs = new Map<
    CategoryName,
    { input: HTMLInputElement; desc: HTMLSpanElement; baseDesc: string }
  >()
  const categoryNodes: HTMLLabelElement[] = []
  for (const [name, label, description] of CATEGORIES) {
    const row = el("label", { class: "i10-c15t-item" })
    const input = el("input", { type: "checkbox", name })
    const copy = el("div")
    const desc = el("span", undefined, description)
    copy.append(el("strong", undefined, label), desc)
    row.append(input, copy)
    inputs.set(name, { input, desc, baseDesc: description })
    categoryNodes.push(row)
  }

  const dialogError = el(
    "p",
    { role: "alert", class: "i10-c15t-error", hidden: "" },
    "We couldn't save your choices on our server. Check your cookie settings and try again.",
  )
  const saveButton = el(
    "button",
    { type: "button", class: "i10-c15t-btn" },
    "Save choices",
  )
  const dialogActions = el("div", { class: "i10-c15t-actions" })
  const dialogReject = el(
    "button",
    { type: "button", class: "i10-c15t-btn", "data-variant": "secondary" },
    "Reject all",
  )
  const dialogAccept = el(
    "button",
    { type: "button", class: "i10-c15t-btn", "data-variant": "secondary" },
    "Accept all",
  )
  dialogActions.append(dialogReject, dialogAccept)

  dialog.append(
    dialogHead,
    el(
      "p",
      undefined,
      "Choose which cookies to allow on this site. You can change your mind at any time.",
    ),
    necessaryLabel,
    ...categoryNodes,
    policiesNode(),
    dialogError,
    saveButton,
    dialogActions,
  )
  backdrop.append(dialog)
  root.append(banner, backdrop)

  let hasError = false
  let saving = false
  let lastSurface = "none"
  let opener: HTMLElement | null = null

  function openPreferences(trigger?: HTMLElement | null) {
    opener = trigger ?? getDeepActiveElement()
    client.openDialog()
  }

  function setBusy(next: boolean) {
    saving = next
    for (const btn of [
      bannerReject,
      bannerAccept,
      saveButton,
      dialogReject,
      dialogAccept,
    ]) {
      btn.disabled = next
    }
    syncInputs(false)
  }

  function syncInputs(fromSnapshot: boolean) {
    const snap = client.getSnapshot()
    for (const [name, entry] of inputs) {
      const blocked = Boolean(snap.restrictions[name]?.includes("gpc"))
      entry.desc.textContent = blocked
        ? "Off because your browser sends Global Privacy Control."
        : entry.baseDesc
      entry.input.disabled = blocked || saving
      if (blocked) entry.input.checked = false
      else if (fromSnapshot) entry.input.checked = Boolean(snap.effectivePermissions[name])
    }
  }

  function render() {
    const snap = client.getSnapshot()
    const surface = snap.activeUI
    const dialogVisible = surface === "dialog"
    const bannerVisible = !dialogVisible && (surface === "banner" || hasError)
    const openingDialog = dialogVisible && lastSurface !== "dialog"
    const closingDialog = !dialogVisible && lastSurface === "dialog"
    if (openingDialog && !opener) opener = getDeepActiveElement()
    banner.hidden = !bannerVisible
    backdrop.hidden = !dialogVisible
    bannerError.hidden = !hasError
    dialogError.hidden = !hasError
    if (openingDialog) syncInputs(true)
    else syncInputs(false)
    lastSurface = surface
    if (openingDialog) {
      const target = getFocusableElements(dialog)[0] ?? dialog
      target.focus()
    } else if (closingDialog) {
      const returnTo = opener
      opener = null
      if (returnTo && returnTo.isConnected && returnTo.getClientRects().length > 0) {
        returnTo.focus()
      }
    }
  }

  function dismissDialog() {
    const snap = client.getSnapshot()
    if (snap.promptRequirement.kind === "choice") client.showBanner()
    else client.closeDialog()
  }

  async function save(mode: "all" | "none" | "custom") {
    hasError = false
    setBusy(true)
    render()
    try {
      const snap = client.getSnapshot()
      const hasGpcBlock = CATEGORIES.some(([name]) =>
        snap.restrictions[name]?.includes("gpc"),
      )
      const result =
        mode === "none"
          ? await client.rejectAll()
          : mode === "all" && !hasGpcBlock
            ? await client.acceptAll()
            : await client.save(
                Object.fromEntries(
                  CATEGORIES.map(([name]) => {
                    const blocked = Boolean(snap.restrictions[name]?.includes("gpc"))
                    const checked =
                      mode === "all" ? true : Boolean(inputs.get(name)?.input.checked)
                    return [name, !blocked && checked]
                  }),
                ),
              )
      if (!result.ok) hasError = true
    } catch {
      hasError = true
    } finally {
      setBusy(false)
      render()
    }
  }

  bannerClose.addEventListener("click", () => {
    hasError = false
    client.closeDialog()
    render()
  })
  bannerReject.addEventListener("click", () => void save("none"))
  bannerAccept.addEventListener("click", () => void save("all"))
  bannerChoose.addEventListener("click", () => openPreferences(bannerChoose))
  dialogClose.addEventListener("click", dismissDialog)
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) dismissDialog()
  })
  dialogReject.addEventListener("click", () => void save("none"))
  dialogAccept.addEventListener("click", () => void save("all"))
  saveButton.addEventListener("click", () => void save("custom"))
  document.addEventListener("keydown", (event) => {
    if (backdrop.hidden) return
    if (event.key === "Escape") {
      event.preventDefault()
      dismissDialog()
      return
    }
    if (event.key === "Tab") {
      const focusables = getFocusableElements(dialog)
      if (focusables.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = focusables[0]!
      const last = focusables[focusables.length - 1]!
      const current = shadow.activeElement
      if (event.shiftKey) {
        if (!current || current === first || !dialog.contains(current)) {
          event.preventDefault()
          last.focus()
        }
      } else if (!current || current === last || !dialog.contains(current)) {
        event.preventDefault()
        first.focus()
      }
    }
  })

  // Handle persistent footer link "#c15t-preferences" cleanly across SPA navigations.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("a") : null
    if (target && target.getAttribute("href") === "#c15t-preferences") {
      event.preventDefault()
      openPreferences(target instanceof HTMLElement ? target : null)
    }
  })
  const checkHash = () => {
    if (window.location.hash === "#c15t-preferences") {
      openPreferences()
      history.replaceState(null, "", window.location.pathname + window.location.search)
    }
  }
  window.addEventListener("hashchange", checkHash)
  checkHash()

  client.subscribe(render)
  client.on("ui", render)

  const attach = () => {
    if (!host.isConnected && document.body) document.body.append(host)
    render()
  }
  if (document.body) attach()
  else document.addEventListener("DOMContentLoaded", attach, { once: true })
}

mount()
