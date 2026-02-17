---

### File 3: `design.md`

```markdown
# UI/UX Design Specifications: 0xChat

## Aesthetic: "Data Terminal"
* **Theme:** Deep Dark Mode (Hex: `#0a0a0a`).
* **Accents:** Neon Green (`#00ff9d`) for "Secure/Online", Amber (`#ffbf00`) for "Pending".
* **Font:** Monospace for Addresses (`JetBrains Mono`), Sans-serif for UI (`Inter`).

## Window Layout (Desktop)
* **Sidebar (Left, 250px):**
    * **Header:** User's Profile (Blockie + Address).
    * **Search Bar:** "0x... or ENS".
    * **Conversation List:** Virtualized list (for performance). Active chat highlighted with a subtle glow.
* **Main Chat Area (Right, Flex-Grow):**
    * **Header:** Recipient Info + "Block/Trust" toggle.
    * **Message Stream:** Bubbles.
        * *Self:* Aligned Right, Accent Color background.
        * *Peer:* Aligned Left, Dark Grey background.
    * **Input Area:** Fixed bottom. Textarea auto-expands.

## Interaction Details

### 1. The "Trust" Indicator
Since anyone can message anyone on blockchain, we need a trust layer.
* **New Contact:** Top bar shows a banner: *"This is your first time chatting with 0x123. Do you want to block or trust?"*
* **Trusted:** Small Green Shield icon next to the name.
* **Unknown:** Grey Question Mark icon.

### 2. Native Features (Tauri Specific)
* **System Tray:** App minimizes to tray. Right-click tray to "Quit" or "Mute".
* **Notifications:** Use `tauri-plugin-notification`.
    * *Behavior:* When app is in background, native OS notification triggers on new message.
    * *Privacy:* Notification body should say "New Encrypted Message" instead of showing the content (User preference toggle).

### 3. Error Handling
* **Network Drop:** If the specialized RPC node fails, show a "Reconnecting to Blockchain..." toast (Non-intrusive).
* **Signature Rejected:** Shake animation on the "Sign to Login" modal.