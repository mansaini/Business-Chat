import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message, User, UserRole } from '../types';
import { Send, ArrowLeft, Paperclip, FileText, Image as ImageIcon } from 'lucide-react';
import { chatService } from '../services/chatService';

interface Props {
  currentUser: User;
  conversation: Conversation | null;
  messages: Message[];
  recipient?: User; // For Direct
  groupName?: string; // For Group
  onBack: () => void;
  onRefresh: () => void;
}

const ChatWindow: React.FC<Props> = ({ currentUser, conversation, messages, recipient, groupName, onBack, onRefresh }) => {
  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState<{file: File, type: 'image' | 'file', preview: string} | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, attachment]);

  const handleSend = () => {
    if ((!inputText.trim() && !attachment) || !conversation) return;
    
    // Convert attachment to mock URL (Base64)
    const attachData = attachment ? {
      type: attachment.type,
      url: attachment.preview,
      name: attachment.file.name
    } : undefined;

    if (conversation.type === 'group') {
      chatService.sendMessage(currentUser.id, conversation.id, inputText, attachData, { isGroup: true });
    } else if (recipient) {
      chatService.sendMessage(currentUser.id, recipient.id, inputText, attachData, { isGroup: false });
    }
    
    setInputText('');
    setAttachment(null);
    onRefresh(); // Trigger UI update in parent
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const type = file.type.startsWith('image/') ? 'image' : 'file';
      
      const reader = new FileReader();
      reader.onload = (ev) => {
        if(ev.target?.result) {
           setAttachment({
             file,
             type,
             preview: ev.target.result as string
           });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 hidden md:flex flex-col items-center justify-center bg-wa-chat-bg border-b-8 border-wa-teal h-full">
        <div className="text-center p-8">
          <h2 className="text-3xl font-light text-gray-600 mb-4">Broadcast-to-Chat</h2>
          <p className="text-gray-500">Select a conversation or create a group to start messaging.</p>
        </div>
      </div>
    );
  }

  // Display Info Logic
  const displayName = conversation.type === 'group' ? (groupName || conversation.name) : recipient?.name;
  const displayAvatar = conversation.type === 'group' 
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || 'G')}&background=random`
    : recipient?.avatar;
  const subText = conversation.type === 'group' 
    ? `${conversation.participants.length} members`
    : recipient?.role;

  return (
    <div className="flex-1 flex flex-col h-full bg-wa-chat-bg relative">
      {/* Header */}
      <div className="bg-gray-50 p-3 flex items-center border-b border-gray-200 shadow-sm z-10">
        <button onClick={onBack} className="md:hidden mr-3 text-gray-600">
          <ArrowLeft size={24} />
        </button>
        <img src={displayAvatar} alt={displayName} className="w-10 h-10 rounded-full mr-3" />
        <div className="flex flex-col">
          <span className="font-semibold text-gray-800">{displayName}</span>
          <span className="text-xs text-gray-500 capitalize">{subText}</span>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-4" 
        style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}
      >
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.id;
          const senderUser = !isMe && conversation.type === 'group' ? chatService.getUser(msg.senderId) : null;
          
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[70%] rounded-lg p-2 shadow-sm relative ${
                  isMe ? 'bg-wa-light text-gray-900 rounded-tr-none' : 'bg-white text-gray-900 rounded-tl-none'
                }`}
              >
                {/* Group Chat: Show Sender Name */}
                {senderUser && (
                   <div className="text-[11px] font-bold text-orange-600 mb-1">{senderUser.name}</div>
                )}
                
                {/* Media Rendering */}
                {msg.type === 'image' && msg.attachmentUrl && (
                  <div className="mb-1 rounded overflow-hidden">
                    <img src={msg.attachmentUrl} alt="Attachment" className="max-w-full h-auto max-h-64 object-cover" />
                  </div>
                )}
                
                {msg.type === 'file' && msg.attachmentUrl && (
                  <div className="mb-1 p-3 bg-black/5 rounded flex items-center space-x-3 hover:bg-black/10 transition-colors cursor-pointer">
                    <div className="p-2 bg-red-100 rounded-full text-red-500">
                      <FileText size={20} />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <a href={msg.attachmentUrl} download={msg.attachmentName} className="font-medium text-sm truncate text-blue-600 hover:underline">
                        {msg.attachmentName || 'Document'}
                      </a>
                      <span className="text-xs text-gray-500">Click to download</span>
                    </div>
                  </div>
                )}

                {msg.text && <p className="text-sm whitespace-pre-wrap p-1">{msg.text}</p>}
                
                <div className={`text-[10px] text-right mt-1 ${isMe ? 'text-green-800' : 'text-gray-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachment Preview */}
      {attachment && (
        <div className="px-4 py-2 bg-gray-100 border-t border-gray-200 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            {attachment.type === 'image' ? (
              <img src={attachment.preview} className="w-12 h-12 object-cover rounded" />
            ) : (
              <div className="w-12 h-12 bg-red-100 rounded flex items-center justify-center text-red-500">
                <FileText size={24} />
              </div>
            )}
            <span className="text-sm text-gray-600 truncate max-w-[200px]">{attachment.file.name}</span>
          </div>
          <button onClick={() => setAttachment(null)} className="text-red-500 text-sm font-medium hover:underline">Remove</button>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-gray-50 p-3 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          {/* Attachment Button */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            className="hidden" 
            accept="image/*, .pdf, .doc, .docx, .txt" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
            title="Attach File"
          >
            <Paperclip size={20} />
          </button>

          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 p-3 rounded-lg border border-gray-300 focus:outline-none focus:border-wa-teal bg-white"
          />
          <button 
            onClick={handleSend}
            disabled={!inputText.trim() && !attachment}
            className="p-3 bg-wa-teal text-white rounded-full hover:bg-teal-700 disabled:opacity-50 transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;