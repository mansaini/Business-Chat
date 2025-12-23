import React, { useState, useEffect } from 'react';
import ChatSidebar from './components/ChatSidebar';
import ChatWindow from './components/ChatWindow';
import BroadcastComposer from './components/BroadcastComposer';
import CreateResourceModal from './components/CreateResourceModal';
import LoginScreen from './components/LoginScreen';
import { chatService } from './services/chatService';
import { MOCK_USERS } from './constants';
import { User, Conversation, Message } from './types';
import { RefreshCw, LogOut } from 'lucide-react';

const App: React.FC = () => {
  // --- STATE ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Modals
  const [showBroadcastModal, setShowBroadcastModal] = useState(false); // Sending Blast
  const [showCreateListModal, setShowCreateListModal] = useState(false); // Creating List
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false); // Creating Group

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // --- EFFECTS ---

  // 1. Initial Load & Refresh
  useEffect(() => {
    if (currentUser) {
      refreshData();
    }
  }, [currentUser, refreshTrigger]);

  // 2. Poll for updates (Simulating real-time socket)
  useEffect(() => {
    const handleStorageUpdate = () => {
      if(currentUser) refreshData();
    };
    window.addEventListener('storage-update', handleStorageUpdate);
    return () => window.removeEventListener('storage-update', handleStorageUpdate);
  }, [currentUser, activeConvId]);

  // --- HELPERS ---

  const refreshData = () => {
    if (!currentUser) return;
    const userConvs = chatService.getConversationsForUser(currentUser.id);
    setConversations(userConvs);

    if (activeConvId) {
      setMessages(chatService.getMessages(activeConvId));
    }
  };

  const handleSelectConversation = (id: string) => {
    setActiveConvId(id);
    setMessages(chatService.getMessages(id));
  };

  const getUserDetails = (userId: string) => chatService.getUser(userId);

  const getActiveConversation = () => {
    if (!activeConvId) return null;
    return conversations.find(c => c.id === activeConvId) || null;
  };

  const getActiveRecipient = () => {
    const conv = getActiveConversation();
    if (!conv || !currentUser) return undefined;
    if (conv.type === 'group') return undefined; // Groups don't have a single recipient
    
    const otherId = conv.participants.find(p => p !== currentUser.id);
    return otherId ? getUserDetails(otherId) : undefined;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveConvId(null);
  };

  const handleCreateList = (name: string, ids: string[]) => {
    if(!currentUser) return;
    chatService.createBroadcastList(name, currentUser.id, ids);
    setRefreshTrigger(p => p + 1);
  };

  const handleCreateGroup = (name: string, ids: string[]) => {
    if(!currentUser) return;
    const groupId = chatService.createGroupChat(name, ids, currentUser.id);
    setRefreshTrigger(p => p + 1);
    setActiveConvId(groupId); // Open new group immediately
  };

  // --- RENDER ---

  if (!currentUser) {
    return <LoginScreen onLogin={setCurrentUser} />;
  }

  return (
    <div className="flex flex-col h-screen w-full bg-gray-100 relative overflow-hidden">
      
      {/* HEADER / TOOLBAR */}
      <div className="bg-slate-800 text-white p-2 text-xs flex justify-between items-center z-50">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-yellow-400">DEMO MODE:</span>
          
          {/* USER ROLE SWITCHER */}
          <select 
            className="bg-slate-700 border border-slate-600 rounded px-2 py-1 cursor-pointer hover:bg-slate-600 transition-colors focus:outline-none focus:border-yellow-400"
            value={currentUser.id}
            onChange={(e) => {
              const user = MOCK_USERS.find(u => u.id === e.target.value);
              if (user) {
                setCurrentUser(user);
                setActiveConvId(null);
                setMessages([]);
              }
            }}
          >
            {MOCK_USERS.map(u => (
              <option key={u.id} value={u.id}>
                 {u.role === 'admin' ? '👑' : '👤'} {u.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex space-x-2 items-center">
          <button onClick={() => setRefreshTrigger(p => p + 1)} title="Force Refresh" className="hover:text-wa-light">
            <RefreshCw size={14} />
          </button>
          <div className="h-4 w-px bg-slate-600 mx-2"></div>
          <button onClick={handleLogout} className="flex items-center space-x-1 hover:text-red-400">
            <span>Logout</span>
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar */}
        <div className={`${activeConvId ? 'hidden md:flex' : 'flex'} w-full md:w-auto`}>
          <ChatSidebar 
            currentUser={currentUser}
            conversations={conversations}
            broadcastLists={chatService.getBroadcastLists(currentUser.id)}
            activeConvId={activeConvId}
            onSelectConversation={handleSelectConversation}
            onSelectBroadcastList={() => setShowBroadcastModal(true)} 
            onCreateGroup={() => setShowCreateGroupModal(true)}
            onCreateList={() => setShowCreateListModal(true)}
            getUserDetails={getUserDetails}
          />
        </div>

        {/* Chat Window */}
        <div className={`${!activeConvId ? 'hidden md:flex' : 'flex'} flex-1`}>
          <ChatWindow 
            currentUser={currentUser}
            conversation={getActiveConversation()}
            messages={messages}
            recipient={getActiveRecipient()}
            groupName={getActiveConversation()?.name}
            onBack={() => setActiveConvId(null)}
            onRefresh={() => setRefreshTrigger(prev => prev + 1)}
          />
        </div>
      </div>

      {/* SEND BROADCAST MODAL */}
      {showBroadcastModal && (
        <BroadcastComposer 
          currentUser={currentUser}
          lists={chatService.getBroadcastLists(currentUser.id)}
          onClose={() => setShowBroadcastModal(false)}
          onRefresh={() => setRefreshTrigger(prev => prev + 1)}
        />
      )}

      {/* CREATE LIST MODAL */}
      {showCreateListModal && (
        <CreateResourceModal 
          mode="broadcast"
          currentUser={currentUser}
          availableUsers={chatService.getAllUsers()}
          onClose={() => setShowCreateListModal(false)}
          onCreate={handleCreateList}
        />
      )}

      {/* CREATE GROUP MODAL */}
      {showCreateGroupModal && (
        <CreateResourceModal 
          mode="group"
          currentUser={currentUser}
          availableUsers={chatService.getAllUsers()}
          onClose={() => setShowCreateGroupModal(false)}
          onCreate={handleCreateGroup}
        />
      )}
    </div>
  );
};

export default App;