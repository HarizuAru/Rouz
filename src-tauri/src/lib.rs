mod types;
mod db;
mod commands;

use tokio::sync::Mutex;
use commands::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            db: Mutex::new(None),
            user_address: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            commands::connect_user,
            commands::get_conversations,
            commands::get_messages,
            commands::send_message,
            commands::resolve_ens,
            commands::update_trust_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
