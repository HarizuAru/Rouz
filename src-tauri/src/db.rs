use sqlx::{SqlitePool, sqlite::SqlitePoolOptions};
use std::path::PathBuf;

pub struct Database {
    pool: SqlitePool,
}

impl Database {
    pub async fn new(db_path: PathBuf) -> Result<Self, sqlx::Error> {
        // Ensure parent directory exists
        if let Some(parent) = db_path.parent() {
            std::fs::create_dir_all(parent).ok();
        }

        let db_url = format!("sqlite:{}", db_path.display());
        
        let pool = SqlitePoolOptions::new()
            .max_connections(5)
            .connect(&db_url)
            .await?;

        // Run migrations
        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS contacts (
                address TEXT PRIMARY KEY,
                ens_name TEXT,
                avatar_url TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            "#
        )
        .execute(&pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT NOT NULL,
                sender_address TEXT NOT NULL,
                content TEXT NOT NULL,
                content_type TEXT DEFAULT 'text/plain',
                status TEXT CHECK(status IN ('sending', 'sent', 'delivered', 'failed')),
                timestamp DATETIME NOT NULL,
                FOREIGN KEY(conversation_id) REFERENCES contacts(address)
            );
            "#
        )
        .execute(&pool)
        .await?;

        Ok(Self { pool })
    }

    pub async fn add_contact(&self, address: &str, ens_name: Option<&str>) -> Result<(), sqlx::Error> {
        sqlx::query(
            "INSERT OR IGNORE INTO contacts (address, ens_name) VALUES (?, ?)"
        )
        .bind(address)
        .bind(ens_name)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    pub async fn get_conversations(&self) -> Result<Vec<crate::types::Conversation>, sqlx::Error> {
        let conversations = sqlx::query_as::<_, (String, Option<String>, Option<String>, String)>(
            "SELECT address, ens_name, avatar_url, created_at FROM contacts ORDER BY created_at DESC"
        )
        .fetch_all(&self.pool)
        .await?
        .into_iter()
        .map(|(address, ens_name, avatar_url, created_at)| crate::types::Conversation {
            address,
            ens_name,
            avatar_url,
            created_at,
        })
        .collect();

        Ok(conversations)
    }

    pub async fn save_message(&self, message: &crate::types::Message) -> Result<(), sqlx::Error> {
        sqlx::query(
            "INSERT INTO messages (id, conversation_id, sender_address, content, content_type, status, timestamp) 
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
        .bind(&message.id)
        .bind(&message.conversation_id)
        .bind(&message.sender_address)
        .bind(&message.content)
        .bind(&message.content_type)
        .bind(&message.status)
        .bind(&message.timestamp)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    pub async fn get_messages(&self, conversation_id: &str) -> Result<Vec<crate::types::Message>, sqlx::Error> {
        let messages = sqlx::query_as::<_, (String, String, String, String, String, String, String)>(
            "SELECT id, conversation_id, sender_address, content, content_type, status, timestamp 
             FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC"
        )
        .bind(conversation_id)
        .fetch_all(&self.pool)
        .await?
        .into_iter()
        .map(|(id, conversation_id, sender_address, content, content_type, status, timestamp)| {
            crate::types::Message {
                id,
                conversation_id,
                sender_address,
                content,
                content_type,
                status,
                timestamp,
            }
        })
        .collect();

        Ok(messages)
    }
}
