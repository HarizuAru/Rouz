# System Architecture: 0xChat (Tauri/Rust)

## Architectural Pattern: "The Fortress Pattern"
The application is divided into two strictly isolated zones:
1.  **The Fortress (Rust Backend):** Holds the Private Keys, manages the Database, and executes XMTP networking.
2.  **The Viewport (React Frontend):** Only displays data. It **NEVER** touches private keys.

## Data Flow Pipeline

### 1. Initialization & Auth
1.  **UI:** User clicks "Connect Wallet" (injected via window.ethereum or WalletConnect).
2.  **Bridge:** UI sends the public address to Rust via `invoke('connect_user', { address })`.
3.  **Rust:** * Initializes a local SQLite database at `$APP_DATA/0xchat.db`.
    * Checks if an XMTP identity exists on disk.
    * If no identity: Requests a signature from the UI to generate new XMTP keys.
    * **CRITICAL:** XMTP Keys are stored in the OS Keychain (using `keyring` crate), NOT in the local folder.

### 2. Message Synchronization (The Loop)
* **Background Task (Tokio Spawn):**
    * Rust spawns a continuous loop `tokio::spawn(async move { ... })`.
    * It listens to the XMTP stream for new messages.
    * **On New Message:**
        1.  Decrypts payload using internal keys.
        2.  Writes message to SQLite `messages` table.
        3.  Emits a Tauri Event `emit('new_message', payload)` to the frontend.
* **Frontend:**
    * Listens for `new_message` event.
    * Updates the React Query cache to show the notification bubble.

### 3. Sending Messages
1.  **UI:** User types text and hits Send.
2.  **Bridge:** Calls `invoke('send_message', { recipient, content })`.
3.  **Rust:**
    * Resolves `recipient` (ENS to 0x Address).
    * Encrypts content using XMTP.
    * Publishes to the decentralized network.
    * Optimistically updates the local SQLite DB.
    * Returns `Success/Error` to UI.

## Database Schema (SQLite)

```sql
CREATE TABLE contacts (
    address TEXT PRIMARY KEY,
    ens_name TEXT,
    avatar_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id TEXT PRIMARY KEY, -- XMTP Message ID
    conversation_id TEXT NOT NULL, -- Wallet Address of peer
    sender_address TEXT NOT NULL,
    content TEXT NOT NULL, -- Decrypted text (stored encrypted by SQLCipher)
    content_type TEXT DEFAULT 'text/plain',
    status TEXT CHECK(status IN ('sending', 'sent', 'delivered', 'failed')),
    timestamp DATETIME NOT NULL,
    FOREIGN KEY(conversation_id) REFERENCES contacts(address)
);