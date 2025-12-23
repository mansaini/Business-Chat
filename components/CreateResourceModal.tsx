import React, { useState } from 'react';
import { User } from '../types';
import { X, Check, Users, List } from 'lucide-react';

interface Props {
  mode: 'group' | 'broadcast';
  currentUser: User;
  availableUsers: User[];
  onClose: () => void;
  onCreate: (name: string, selectedUserIds: string[]) => void;
}

const CreateResourceModal: React.FC<Props> = ({ mode, currentUser, availableUsers, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Filter out current user from selection list
  const selectableUsers = availableUsers.filter(u => u.id !== currentUser.id);

  const toggleUser = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(uid => uid !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (!name.trim() || selectedIds.length === 0) return;
    onCreate(name, selectedIds);
    onClose();
  };

  const title = mode === 'group' ? 'Create Group Chat' : 'Create Broadcast List';
  const icon = mode === 'group' ? <Users size={20} /> : <List size={20} />;
  const description = mode === 'group' 
    ? 'Start a conversation where everyone can chat together.'
    : 'Create a list to send one-way blasts (delivered as direct messages).';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-wa-teal p-4 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center space-x-2">
            {icon}
            <h2 className="font-semibold text-lg">{title}</h2>
          </div>
          <button onClick={onClose} className="hover:bg-teal-700 p-1 rounded">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto">
            <p className="text-sm text-gray-500 mb-4">{description}</p>
            
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    {mode === 'group' ? 'Group Subject' : 'List Name'}
                </label>
                <input 
                    type="text" 
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-wa-teal focus:outline-none"
                    placeholder="E.g., Sales Team, Office Party..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Members ({selectedIds.length})
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-100 rounded-md p-2">
                    {selectableUsers.map(user => (
                        <div 
                            key={user.id} 
                            onClick={() => toggleUser(user.id)}
                            className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors ${
                                selectedIds.includes(user.id) ? 'bg-green-50 border border-green-200' : 'hover:bg-gray-50'
                            }`}
                        >
                            <div className={`w-5 h-5 rounded border mr-3 flex items-center justify-center ${
                                selectedIds.includes(user.id) ? 'bg-wa-teal border-wa-teal' : 'border-gray-300'
                            }`}>
                                {selectedIds.includes(user.id) && <Check size={14} className="text-white" />}
                            </div>
                            <img src={user.avatar} className="w-8 h-8 rounded-full mr-2" alt="" />
                            <span className="text-sm text-gray-800">{user.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 flex justify-end shrink-0">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-md mr-2"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={!name.trim() || selectedIds.length === 0}
            className="px-4 py-2 bg-wa-teal text-white font-medium rounded-md hover:bg-teal-700 disabled:opacity-50"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateResourceModal;
