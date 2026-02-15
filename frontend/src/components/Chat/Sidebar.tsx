import { useUser } from "@clerk/clerk-react";
import { useNavigate, useParams } from "react-router-dom";
import { MessageSquare, Plus } from "lucide-react";
import { useState } from "react";

interface ChatMetadata {
  messages: Array<{ role: string; content: string }>;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export default function Sidebar() {
  const { user } = useUser();
  const navigate = useNavigate();
  const { chatId: currentChatId } = useParams();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const chatHistory = (user?.unsafeMetadata?.chatHistory as Record<string, ChatMetadata>) || {};
  const chatRooms = Object.entries(chatHistory).sort(
    ([, a], [, b]) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleNewChat = () => {
    const newChatId = crypto.randomUUID();
    navigate(`/${newChatId}/chat`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getChatTitle = (chatId: string, chat: ChatMetadata) => {
    if (chat.title) return chat.title;
    const firstUserMessage = chat.messages.find(m => m.role === "user");
    return firstUserMessage?.content.slice(0, 30) + "..." || `Chat ${chatId.slice(0, 8)}`;
  };

  if (isCollapsed) {
    return (
      <div className="border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex flex-col items-center py-4 gap-2">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors cursor-pointer"
          title="Expand sidebar"
        >
          <MessageSquare size={20} />
        </button>
        <button
          onClick={handleNewChat}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer rounded-lg transition-colors"
          title="New chat"
        >
          <Plus size={20} />
        </button>
      </div>
    );
  }

  return (
    <div className="w-56 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <h2 className="font-semibold text-sm">Chat History</h2>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer rounded transition-colors"
          title="Collapse sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="opacity-60">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="p-2">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm cursor-pointer"
        >
          <Plus size={16} />
          <span>New Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {chatRooms.length === 0 ? (
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-8">
            No chats yet
          </div>
        ) : (
          chatRooms.map(([chatId, chat]) => (
            <button
              key={chatId}
              onClick={() => navigate(`/${chatId}/chat`)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                currentChatId === chatId
                  ? "bg-gray-100 dark:bg-gray-900/30 text-green-700 dark:text-green-100 cursor-pointer"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
              }`}
            >
              <div className="flex items-start gap-2">
                <MessageSquare size={16} className="mt-0.5 shrink-0 opacity-60" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {getChatTitle(chatId, chat)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(chat.updatedAt)}
                  </div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
