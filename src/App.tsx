import { useState, useEffect } from "react";
import { HelpCircle } from "lucide-react";
import { listenForNewMessages, connectUser, sendMessage, getConversations, type Message, type Conversation } from "./lib/tauri";

function App() {
  const [connected, setConnected] = useState(false);
  const [userAddress, setUserAddress] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newChatAddress, setNewChatAddress] = useState("");
  const [messageInput, setMessageInput] = useState("");

  useEffect(() => {
    // Listen for new messages from Rust backend
    const unlisten = listenForNewMessages((message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  const handleConnectWallet = async () => {
    try {
      const mockAddress = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb";
      console.log("Connecting with address:", mockAddress);

      await connectUser(mockAddress);
      console.log("User connected");

      setUserAddress(mockAddress);
      setConnected(true);
      console.log("State updated, should show main interface now");

      // Load existing conversations
      try {
        const convos = await getConversations();
        console.log("Conversations loaded:", convos);
        setConversations(convos);
      } catch (e) {
        console.log("No conversations yet, that's ok");
      }
    } catch (error) {
      console.error("Failed to connect:", error);
      alert("Error connecting: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleStartNewChat = () => {
    if (newChatAddress.trim()) {
      setActiveConversation(newChatAddress.trim());
      setNewChatAddress("");
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeConversation) return;

    try {
      const message = await sendMessage(activeConversation, messageInput.trim());
      setMessages((prev) => [...prev, message]);
      setMessageInput("");

      // Reload conversations to show the new one
      const convos = await getConversations();
      setConversations(convos);
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Error sending message: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  if (!connected) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-neon-green font-mono">0xChat</h1>
          <p className="text-gray-400">The Sovereign Desktop Messenger</p>
          <button
            onClick={handleConnectWallet}
            className="px-6 py-3 bg-neon-green text-background font-semibold rounded-lg hover:bg-opacity-90 transition-all cursor-pointer pointer-events-auto"
            style={{ zIndex: 1000, pointerEvents: 'auto' }}
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-64 border-r border-light-grey flex flex-col">
        {/* User Profile */}
        <div className="p-4 border-b border-light-grey">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-neon-green" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400">Connected</p>
              <p className="text-sm font-mono truncate">{userAddress.slice(0, 6)}...{userAddress.slice(-4)}</p>
            </div>
          </div>
        </div>

        {/* Search Bar / New Chat */}
        <div className="p-4 space-y-2">
          <input
            type="text"
            placeholder="0x... or ENS"
            value={newChatAddress}
            onChange={(e) => setNewChatAddress(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleStartNewChat()}
            className="w-full px-3 py-2 bg-background border border-light-grey rounded-lg focus:outline-none focus:border-neon-green font-mono text-sm"
          />
          <button
            onClick={handleStartNewChat}
            className="w-full px-3 py-2 bg-neon-green text-background font-semibold rounded-lg hover:bg-opacity-90 transition-all text-sm"
          >
            Start New Chat
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {conversations.map((conv) => (
            <div
              key={conv.address}
              onClick={() => setActiveConversation(conv.address)}
              className={`conversation-item ${activeConversation === conv.address ? 'conversation-item-active' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-dark-grey" />
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-sm truncate">{conv.ens_name || `${conv.address.slice(0, 6)}...${conv.address.slice(-4)}`}</p>
                  <p className="text-xs text-gray-400">Click to open</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-light-grey flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-dark-grey" />
                <div>
                  <p className="font-mono">{activeConversation.slice(0, 6)}...{activeConversation.slice(-4)}</p>
                  <div className="flex items-center gap-2 text-xs">
                    <HelpCircle size={14} className="text-gray-400" />
                    <span className="text-gray-400">Unknown Contact</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages
                .filter((msg) => msg.conversation_id === activeConversation)
                .map((msg) => (
                  <div
                    key={msg.id}
                    className={msg.sender_address === userAddress ? "message-bubble-self" : "message-bubble-peer"}
                  >
                    <p>{msg.content}</p>
                    <p className="text-xs opacity-70 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                  </div>
                ))}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-light-grey">
              <div className="flex gap-2">
                <textarea
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-dark-grey border border-light-grey rounded-lg focus:outline-none focus:border-neon-green resize-none"
                  rows={1}
                />
                <button
                  onClick={handleSendMessage}
                  className="px-6 py-2 bg-neon-green text-background font-semibold rounded-lg hover:bg-opacity-90 transition-all"
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <p className="text-lg">No conversation selected</p>
              <p className="text-sm mt-2">Enter an address to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
