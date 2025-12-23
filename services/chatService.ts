import { Conversation, Message, BroadcastList, User, UserRole } from '../types';
import { MOCK_USERS, INITIAL_BROADCAST_LISTS, CURRENT_TENANT_ID } from '../constants';

// This Service mocks Firebase Firestore behavior using in-memory storage.
// In production, replace `localStorage` calls with `await firestore.collection(...)...`

class MockChatService {
  private users: User[] = MOCK_USERS;
  private conversations: Conversation[] = [];
  private messages: Record<string, Message[]> = {}; // Keyed by conversationId
  private broadcastLists: BroadcastList[] = INITIAL_BROADCAST_LISTS;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const stored = localStorage.getItem('saas_chat_db');
    if (stored) {
      const data = JSON.parse(stored);
      this.conversations = data.conversations || [];
      this.messages = data.messages || {};
      this.broadcastLists = data.broadcastLists || INITIAL_BROADCAST_LISTS;
    } else {
      // Seed initial data
      this.conversations = [];
    }
  }

  private saveToStorage() {
    localStorage.setItem('saas_chat_db', JSON.stringify({
      conversations: this.conversations,
      messages: this.messages,
      broadcastLists: this.broadcastLists
    }));
    // Dispatch event to simulate real-time socket update for other tabs/components
    window.dispatchEvent(new Event('storage-update'));
  }

  // Helper: Deterministic Conversation ID for Direct Chats
  private getDirectConvId(userA: string, userB: string): string {
    return [userA, userB].sort().join('_');
  }

  // -------------------------------------------------------
  // 1. GET DATA
  // -------------------------------------------------------

  getAllUsers(): User[] {
    return this.users;
  }

  getUsersByTenant(tenantId: string): User[] {
    return this.users.filter(u => u.tenantId === tenantId);
  }

  getUser(userId: string): User | undefined {
    return this.users.find(u => u.id === userId);
  }

  getConversationsForUser(userId: string): Conversation[] {
    return this.conversations.filter(c => c.participants.includes(userId))
      .sort((a, b) => b.lastMessageTimestamp - a.lastMessageTimestamp);
  }

  getMessages(conversationId: string): Message[] {
    return this.messages[conversationId] || [];
  }

  getBroadcastLists(ownerId: string): BroadcastList[] {
    // In universal mode, we might want to let everyone see lists, 
    // but typically lists are personal or tenant-wide. 
    // For now, let's return all lists for the tenant to allow sharing, 
    // or filter by owner if strict.
    // Let's filter by Tenant ID implicitly (assuming lists belong to tenant logic later)
    // For this mock, we return lists owned by the user.
    return this.broadcastLists.filter(l => l.ownerId === ownerId);
  }

  // -------------------------------------------------------
  // 2. SEND MESSAGE
  // -------------------------------------------------------

  sendMessage(
    senderId: string, 
    targetId: string, // Can be Receiver User ID (Direct) OR Conversation ID (Group)
    text: string, 
    attachment?: { type: 'image' | 'file', url: string, name?: string },
    options: { isGroup?: boolean, isBroadcast?: boolean } = {}
  ) {
    const { isGroup = false, isBroadcast = false } = options;
    let convId: string;
    let conv: Conversation | undefined;

    const previewText = attachment ? (attachment.type === 'image' ? '📷 Image' : '📎 File') : text;

    if (isGroup) {
      // Target is already the Conversation ID
      convId = targetId;
      conv = this.conversations.find(c => c.id === convId);
      if (!conv) throw new Error("Group conversation not found");
    } else {
      // Target is User ID, calculate Direct ID
      convId = this.getDirectConvId(senderId, targetId);
      conv = this.conversations.find(c => c.id === convId);
      
      if (!conv) {
        // Auto-create direct conversation
        conv = {
          id: convId,
          type: 'direct',
          participants: [senderId, targetId],
          lastMessage: previewText,
          lastMessageTimestamp: Date.now(),
          unreadCount: 1,
        };
        this.conversations.push(conv);
      }
    }

    // Update Metadata
    if (conv) {
        conv.lastMessage = previewText;
        conv.lastMessageTimestamp = Date.now();
        conv.unreadCount += 1; // Simplify unread logic for mock
    }

    // Create Message
    if (!this.messages[convId]) this.messages[convId] = [];
    
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId,
      text,
      timestamp: Date.now(),
      read: false,
      isBroadcast,
      type: attachment ? attachment.type : 'text',
      attachmentUrl: attachment?.url,
      attachmentName: attachment?.name
    };

    this.messages[convId].push(newMessage);
    this.saveToStorage();
    return newMessage;
  }

  // -------------------------------------------------------
  // 3. BROADCAST ALGORITHM (STEALTH)
  // -------------------------------------------------------
  
  async sendBroadcast(
    adminId: string, 
    listId: string, 
    text: string, 
    attachment?: { type: 'image' | 'file', url: string, name?: string }
  ) {
    const list = this.broadcastLists.find(l => l.id === listId);
    if (!list) throw new Error("List not found");

    list.memberIds.forEach(memberId => {
      // Send as Direct Message
      // Stealth Mode: isBroadcast defaults to false for receiver perspective
      this.sendMessage(adminId, memberId, text, attachment, { isGroup: false, isBroadcast: false }); 
    });

    this.saveToStorage();
  }

  // -------------------------------------------------------
  // 4. MANAGEMENT (Groups & Lists)
  // -------------------------------------------------------

  createBroadcastList(name: string, ownerId: string, memberIds: string[]) {
    const newList: BroadcastList = {
      id: `list_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name,
      ownerId,
      memberIds
    };
    this.broadcastLists.push(newList);
    this.saveToStorage();
  }

  createGroupChat(name: string, participantIds: string[], creatorId: string) {
    const allMembers = Array.from(new Set([...participantIds, creatorId])); // Ensure creator is included
    
    const newGroup: Conversation = {
        id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        type: 'group',
        name: name,
        participants: allMembers,
        lastMessage: 'Group created',
        lastMessageTimestamp: Date.now(),
        unreadCount: 0
    };

    this.conversations.push(newGroup);
    
    // Optional: Add a system message
    this.messages[newGroup.id] = [{
        id: 'sys_init',
        senderId: 'system',
        text: `Group "${name}" created.`,
        timestamp: Date.now(),
        read: true,
        type: 'text'
    }];

    this.saveToStorage();
    return newGroup.id;
  }
}

export const chatService = new MockChatService();