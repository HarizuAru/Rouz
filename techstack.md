# Tech Stack: 0xChat (Rust Edition)

## 1. Core Framework (The Engine)
* **Framework:** **Tauri v2**
    * *Why:* Bridges the Rust backend with a web-based frontend. Uses the OS native webview (WebView2/WebKit) instead of bundling Chrome, resulting in a <10MB binary.
* **Language:** **Rust (Edition 2021)**
    * *Role:* Handles all business logic, cryptography, file system access, and network requests.
* **Package Manager:** `cargo` (Rust), `pnpm` (Node.js).

## 2. Backend Logic (Rust Crates)
* **Async Runtime:** `tokio` (Feature: `full`) - For handling asynchronous tasks (network calls, database reads).
* **Serialization:** `serde`, `serde_json` - To marshal data between Rust and the Frontend.
* **Blockchain/EVM:** `alloy` (or `ethers-rs`) - For wallet interaction, ENS resolution, and signing.
* **Messaging Protocol:** `xmtp_mls` (XMTP Rust SDK) - **CRITICAL:** Use the Rust SDK, not the JS SDK, to keep keys secure in the backend memory.
* **Database (Local):** `sqlx` (Features: `sqlite`, `runtime-tokio`, `encrypted`) - Type-safe SQL queries.
* **Encryption (At Rest):** `age` or `sqlcipher` - To encrypt the local SQLite database file so physically stealing the laptop doesn't reveal messages.
* **State Management:** `once_cell` or `lazy_static` - To hold the global XMTP client instance in memory.

## 3. Frontend (The Interface)
* **Framework:** **React 18** (via Vite).
* **Language:** **TypeScript** (Strict Mode).
* **Styling:** **Tailwind CSS v3** + **Shadcn/UI** (For pre-built, accessible components).
* **State Management:** **TanStack Query (React Query)** - To manage async state from the Rust backend.
* **Routing:** **TanStack Router** (Type-safe routing).
* **Icons:** **Lucide React**.

## 4. Development & Build Tools
* **Linter:** `clippy` (Rust), `eslint` (TS).
* **Formatter:** `rustfmt`, `prettier`.
* **Environment:** `.env` handling via `dotenv`.