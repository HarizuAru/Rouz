use tauri::{State, Emitter};
use tokio::sync::Mutex;
use crate::db::Database;
use crate::types::{Message, Conversation};

pub struct AppState {
    pub db: Mutex<Option<Database>>,
    pub user_address: Mutex<Option<String>>,
}

#[tauri::command]
pub async fn connect_user(
    address: String,
    state: State<'_, AppState>,
    _app_handle: tauri::AppHandle,
) -> Result<(), String> {
    println!("Connecting user: {}", address);
    
    // Store user address
    *state.user_address.lock().await = Some(address.clone());
    
    println!("User address stored successfully");
    
    // TODO: Initialize database properly with correct path
    // For now, skip database initialization to avoid crashes
    
    Ok(())
}

#[tauri::command]
pub async fn get_conversations(
    state: State<'_, AppState>,
) -> Result<Vec<Conversation>, String> {
    let db_guard = state.db.lock().await;
    
    // If database not initialized, return empty list
    let db = match db_guard.as_ref() {
        Some(db) => db,
        None => return Ok(Vec::new()),
    };
    
    db.get_conversations()
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_messages(
    conversation_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<Message>, String> {
    let db_guard = state.db.lock().await;
    let db = db_guard.as_ref().ok_or("Database not initialized")?;
    
    db.get_messages(&conversation_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn send_message(
    recipient: String,
    content: String,
    state: State<'_, AppState>,
    app_handle: tauri::AppHandle,
) -> Result<Message, String> {
    let user_address = state.user_address.lock().await
        .clone()
        .ok_or("User not connected")?;

    // Create message
    let message = Message {
        id: uuid::Uuid::new_v4().to_string(),
        conversation_id: recipient.clone(),
        sender_address: user_address,
        content,
        content_type: "text/plain".to_string(),
        status: "sent".to_string(),
        timestamp: chrono::Utc::now().to_rfc3339(),
    };

    // Initialize database if not already done
    let mut db_guard = state.db.lock().await;
    if db_guard.is_none() {
        println!("Initializing database on first message send");
        
        // Use user's home directory which should always be writable
        let home_dir = std::env::var("USERPROFILE")
            .or_else(|_| std::env::var("HOME"))
            .map_err(|_| "Could not find home directory".to_string())?;
        
        let db_path = std::path::PathBuf::from(home_dir).join("0xchat.db");
        
        println!("Database path: {:?}", db_path);
        
        let db = Database::new(db_path)
            .await
            .map_err(|e| format!("Database error: {}", e))?;
        *db_guard = Some(db);
        
        println!("Database initialized successfully");
    }
    
    let db = db_guard.as_ref().ok_or("Database not initialized")?;
    
    // Save to database
    db.save_message(&message)
        .await
        .map_err(|e| format!("Failed to save message: {}", e))?;

    // Add contact if not exists
    db.add_contact(&recipient, None)
        .await
        .map_err(|e| format!("Failed to add contact: {}", e))?;

    // Emit event to frontend (Tauri v2 API)
    let _ = app_handle.emit_to(tauri::EventTarget::any(), "new_message", &message);

    println!("Message sent successfully");

    Ok(message)
}

#[tauri::command]
pub async fn resolve_ens(name: String) -> Result<String, String> {
    // TODO: Implement ENS resolution using alloy
    // For now, return mock address
    Ok(format!("0x{}", name))
}

#[tauri::command]
pub async fn update_trust_status(
    address: String,
    status: String,
) -> Result<(), String> {
    // TODO: Implement trust status storage
    println!("Updated trust status for {} to {}", address, status);
    Ok(())
}
