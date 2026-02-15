import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthState } from '../../lib/auth';
import { Bot, User, ArrowBigLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatInput } from '../../components/Chat/ChatInput';
import { useUser } from '@clerk/clerk-react';
import Sidebar from '../../components/Chat/Sidebar';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatHistory {
  [chatId: string]: {
    messages: Message[];
    title: string;
    createdAt: string;
    updatedAt: string;
  };
}

export default function ChatPage() {
  const { chatId } = useParams<{ chatId: string }>();
  const { user: authUser } = useAuthState();
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://modulo-deployment.onrender.com';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const navigate = useNavigate();

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat history from Clerk metadata when component mounts
  useEffect(() => {
    if (user && chatId) {
      const chatHistory = (user.unsafeMetadata?.chatHistory as ChatHistory) || {};
      const currentChat = chatHistory[chatId];
      
      if (currentChat?.messages) {
        // Convert timestamp strings back to Date objects
        const loadedMessages = currentChat.messages.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(loadedMessages);
      }
    }
  }, [user, chatId]);

  // Save chat history to Clerk metadata
  const saveChatToClerk = async (updatedMessages: Message[]) => {
    if (!user || !chatId) return;

    try {
      const chatHistory = (user.unsafeMetadata?.chatHistory as ChatHistory) || {};
      
      const chatTitle = updatedMessages.find(m => m.role === 'user')?.content.slice(0, 50) || 'New Chat';
      
      chatHistory[chatId] = {
        messages: updatedMessages,
        title: chatTitle,
        createdAt: chatHistory[chatId]?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          chatHistory
        }
      });
    } catch (error) {
      console.error('Failed to save chat to Clerk:', error);
    }
  };

  const handleSendMessage = async (messageContent: string) => {
    if (!authUser?.id || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      timestamp: new Date(),
    };

    const updatedMessagesWithUser = [...messages, userMessage];
    setMessages(updatedMessagesWithUser);
    setIsLoading(true);

    // Create placeholder assistant message
    const assistantId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const response = await fetch(`${API_BASE_URL}/query/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: userMessage.content,
          user_id: authUser.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullAssistantContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullAssistantContent += data.content;
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === assistantId
                      ? { ...msg, content: msg.content + data.content }
                      : msg
                  )
                );
              } else if (data.error) {
                throw new Error(data.error);
              }
            }
          }
        }
      }

      // Save complete conversation to Clerk
      const finalMessages = [
        ...updatedMessagesWithUser,
        { ...assistantMessage, content: fullAssistantContent }
      ];
      await saveChatToClerk(finalMessages);

    } catch (error) {
      const errorContent = 'Sorry, I encountered an error. Please try again.';
      setMessages(prev =>
        prev.map(msg =>
          msg.id === assistantId
            ? { ...msg, content: errorContent }
            : msg
        )
      );
      
      // Save error message to Clerk
      const finalMessages = [
        ...updatedMessagesWithUser,
        { ...assistantMessage, content: errorContent }
      ];
      await saveChatToClerk(finalMessages);
      
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 min-w-0">
        <ArrowBigLeft className='absolute left-65 right-0 top-4 text-xl cursor-pointer text-black dark:text-white dark:hover:text-yellow-400' onClick={() => navigate('/')} />
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
                  <Bot className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Start a conversation
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                Ask me anything about your technical documents
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  message.role === 'user'
                    ? 'bg-green-400 dark:bg-green-300'
                    : 'bg-gray-600 dark:bg-gray-600'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-5 h-5 text-white" />
                ) : (
                  <Bot className="w-5 h-5 text-white" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`flex flex-col max-w-[70%] ${
                  message.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`${
                    message.role === 'user'
                      ? 'bg-gray-200 dark:bg-gray-900 text-black dark:text-white rounded-tr-sm rounded-2xl px-4 py-3 shadow-sm '
                      : ''
                  }`}
                >
                  {message.role === 'assistant' ? (
                    message.content ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-gray-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-200 dark:border-gray-600">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    )
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                  )}
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 px-2">
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
      </div>
    </div>
  );
}