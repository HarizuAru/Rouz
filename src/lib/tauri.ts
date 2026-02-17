import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

// Type definitions for Tauri commands
export interface Message {
    id: string;
    conversation_id: string;
    sender_address: string;
    content: string;
    content_type: string;
    status: 'sending' | 'sent' | 'delivered' | 'failed';
    timestamp: string;
}

export interface Conversation {
    address: string;
    ens_name?: string;
    avatar_url?: string;
    last_message?: string;
    last_message_time?: string;
    unread_count?: number;
}

export interface TrustStatus {
    address: string;
    status: 'trusted' | 'blocked' | 'unknown';
}

// Tauri command wrappers
export async function connectUser(address: string): Promise<void> {
    return await invoke('connect_user', { address });
}

export async function sendMessage(recipient: string, content: string): Promise<Message> {
    return await invoke('send_message', { recipient, content });
}

export async function getConversations(): Promise<Conversation[]> {
    return await invoke('get_conversations');
}

export async function getMessages(conversationId: string): Promise<Message[]> {
    return await invoke('get_messages', { conversationId });
}

export async function resolveEns(name: string): Promise<string> {
    return await invoke('resolve_ens', { name });
}

export async function updateTrustStatus(address: string, status: string): Promise<void> {
    return await invoke('update_trust_status', { address, status });
}

// Event listeners
export function listenForNewMessages(callback: (message: Message) => void) {
    return listen<Message>('new_message', (event) => {
        callback(event.payload);
    });
}
