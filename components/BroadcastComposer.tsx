import React, { useState, useRef } from 'react';
import { User, BroadcastList } from '../types';
import { chatService } from '../services/chatService';
import { X, Send, Users, Paperclip, FileText } from 'lucide-react';

interface Props {
  currentUser: User;
  lists: BroadcastList[];
  onClose: () => void;
  onRefresh: () => void;
}

const BroadcastComposer: React.FC<Props> = ({ currentUser, lists, onClose, onRefresh }) => {
  const [selectedListId, setSelectedListId] = useState<string>(lists[0]?.id || '');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [attachment, setAttachment] = useState<{file: File, type: 'image' | 'file', preview: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    if (!selectedListId || (!message.trim() && !attachment)) return;

    setIsSending(true);
    
    // Convert attachment to mock URL (Base64)
    const attachData = attachment ? {
      type: attachment.type,
      url: attachment.preview,
      name: attachment.file.name
    } : undefined;

    // Simulate network delay
    setTimeout(() => {
      chatService.sendBroadcast(currentUser.id, selectedListId, message, attachData);
      setIsSending(false);
      onRefresh();
      onClose();
    }, 600);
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

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-wa-teal p-4 flex justify-between items-center text-white">
          <div className="flex items-center space-x-2">
            <Users size={20} />
            <h2 className="font-semibold text-lg">Send Broadcast</h2>
          </div>
          <button onClick={onClose} className="hover:bg-teal-700 p-1 rounded">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select List</label>
            <select 
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-wa-teal focus:outline-none"
              value={selectedListId}
              onChange={(e) => setSelectedListId(e.target.value)}
            >
              {lists.map(list => (
                <option key={list.id} value={list.id}>
                  {list.name} ({list.memberIds.length} recipients)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea 
              className="w-full p-3 border border-gray-300 rounded-md h-28 resize-none focus:ring-2 focus:ring-wa-teal focus:outline-none"
              placeholder="Type your announcement here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {/* Attachment Preview */}
          {attachment && (
            <div className="px-3 py-2 bg-gray-100 border border-gray-200 rounded flex justify-between items-center">
              <div className="flex items-center space-x-3">
                {attachment.type === 'image' ? (
                  <img src={attachment.preview} className="w-10 h-10 object-cover rounded" />
                ) : (
                  <div className="w-10 h-10 bg-red-100 rounded flex items-center justify-center text-red-500">
                    <FileText size={20} />
                  </div>
                )}
                <span className="text-sm text-gray-600 truncate max-w-[150px]">{attachment.file.name}</span>
              </div>
              <button onClick={() => setAttachment(null)} className="text-red-500 text-sm font-medium hover:underline">Remove</button>
            </div>
          )}

          <div className="flex items-center space-x-2">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                className="hidden" 
                accept="image/*, .pdf, .doc, .docx, .txt" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded hover:bg-gray-50 text-gray-600 text-sm transition-colors"
                title="Attach File"
              >
                <Paperclip size={16} />
                <span>Add Media</span>
              </button>
          </div>

          <p className="text-xs text-gray-500 mt-1">
            Note: This will be sent as individual direct messages to each recipient.
          </p>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-md mr-2"
          >
            Cancel
          </button>
          <button 
            onClick={handleSend}
            disabled={isSending || (!message.trim() && !attachment)}
            className="px-4 py-2 bg-wa-teal text-white font-medium rounded-md hover:bg-teal-700 flex items-center space-x-2 disabled:opacity-50"
          >
            {isSending ? <span>Sending...</span> : <><span>Send Broadcast</span> <Send size={16} /></>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BroadcastComposer;