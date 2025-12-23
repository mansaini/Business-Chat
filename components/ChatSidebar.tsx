import React, { useState } from 'react';
import { Conversation, User, BroadcastList, UserRole } from '../types';
import { UserPlus, Users, MessageSquare, PlusCircle, Search } from 'lucide-react';

interface Props {
  currentUser: User;
  conversations: Conversation[];
  broadcastLists: BroadcastList[];
  activeConvId: string | null;
  onSelectConversation: (id: string) => void;
  onSelectBroadcastList: (listId: string) => void; // For sending
  onCreateGroup: () => void;
  onCreateList: () => void;
  getUserDetails: (id: string) => User | undefined;
}

const ChatSidebar: React.FC<Props> = ({ 
  currentUser, conversations, broadcastLists, activeConvId, 
  onSelectConversation, onSelectBroadcastList, 
  onCreateGroup, onCreateList,
  getUserDetails 
}) => {
  const [tab, setTab] = useState<'chats' | 'broadcasts'>('chats');
  const [searchQuery, setSearchQuery] = useState('');

  // Helper to find the "other" person in a chat, OR return group info
  const getDisplayInfo = (conv: Conversation) => {
    if (conv.type === 'group') {
      return {
        name: conv.name || 'Group Chat',
        avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(conv.name || 'G') + '&background=random',
        isGroup: true
      };
    }
    // Direct
    const otherId = conv.participants.find(p => p !== currentUser.id);
    const user = otherId ? getUserDetails(otherId) : null;
    return {
      name: user?.name || 'Unknown',
      avatar: user?.avatar || 'https://via.placeholder.com/150',
      isGroup: false
    };
  };

  // Filter conversations based on search
  const filteredConversations = conversations.filter(conv => {
    const info = getDisplayInfo(conv);
    return info.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Filter broadcast lists based on search
  const filteredBroadcasts = broadcastLists.filter(list => 
    list.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200 w-full md:w-80 lg:w-96">
      {/* Header */}
      <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-3">
            <img src={currentUser.avatar} alt="Me" className="w-10 h-10 rounded-full" />
            <span className="font-semibold text-gray-700">My Chats</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-2 bg-white border-b border-gray-100">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
             <Search size={16} className="text-gray-400" />
          </div>
          <input 
             type="text" 
             placeholder="Search contacts or groups..." 
             className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-wa-teal transition-all"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button 
          onClick={() => setTab('chats')}
          className={`flex-1 py-3 text-sm font-medium ${tab === 'chats' ? 'text-wa-teal border-b-2 border-wa-teal' : 'text-gray-500'}`}
        >
          Chats
        </button>
        <button 
          onClick={() => setTab('broadcasts')}
          className={`flex-1 py-3 text-sm font-medium ${tab === 'broadcasts' ? 'text-wa-teal border-b-2 border-wa-teal' : 'text-gray-500'}`}
        >
          Broadcast Lists
        </button>
      </div>

      {/* List Area */}
      <div className="flex-1 overflow-y-auto">
        
        {/* CHATS LIST */}
        {tab === 'chats' && (
          <div className="space-y-0">
             {/* New Group Button */}
            {!searchQuery && (
              <div className="p-3">
                <button 
                  onClick={onCreateGroup}
                  className="w-full flex items-center justify-center space-x-2 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 text-sm transition-colors"
                >
                  <PlusCircle size={16} />
                  <span>New Group Chat</span>
                </button>
              </div>
            )}

            {filteredConversations.length === 0 && (
              <div className="p-6 text-center text-gray-400 text-sm">
                 {searchQuery ? 'No results found.' : 'No active conversations.'}
              </div>
            )}
            
            {filteredConversations.map(conv => {
              const info = getDisplayInfo(conv);
              
              return (
                <div 
                  key={conv.id}
                  onClick={() => onSelectConversation(conv.id)}
                  className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-50 ${activeConvId === conv.id ? 'bg-gray-100' : ''}`}
                >
                  <img src={info.avatar} className="w-12 h-12 rounded-full mr-3" alt="Avatar" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="text-gray-900 font-medium truncate flex items-center">
                        {info.isGroup && <Users size={12} className="mr-1 text-gray-500" />}
                        {info.name}
                      </h3>
                      <span className="text-xs text-gray-400">
                        {new Date(conv.lastMessageTimestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{conv.lastMessage}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* BROADCAST LISTS */}
        {tab === 'broadcasts' && (
          <div className="p-4 space-y-4">
            {!searchQuery && (
              <button 
                onClick={onCreateList}
                className="w-full flex items-center justify-center space-x-2 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-wa-teal hover:text-wa-teal transition-colors"
              >
                <UserPlus size={20} />
                <span>Create New List</span>
              </button>
            )}

            {filteredBroadcasts.length === 0 && searchQuery && (
               <div className="text-center text-gray-400 text-sm py-4">No lists found.</div>
            )}

            {filteredBroadcasts.map(list => (
              <div key={list.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Users size={18} className="text-wa-teal" />
                    <h3 className="font-semibold text-gray-700">{list.name}</h3>
                  </div>
                  <span className="text-xs bg-gray-200 px-2 py-1 rounded-full text-gray-600">
                    {list.memberIds.length} members
                  </span>
                </div>
                <button 
                  onClick={() => onSelectBroadcastList(list.id)}
                  className="text-xs text-wa-teal font-medium hover:underline flex items-center"
                >
                  <MessageSquare size={14} className="mr-1" /> Send Broadcast
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;