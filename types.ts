// ---------------------------------------------------------
// DATA STRUCTURE (NoSQL Schema Recommendation)
// ---------------------------------------------------------

export enum UserRole {
  ADMIN = 'admin',       // Business Owner
  EMPLOYEE = 'employee'  // Staff
}

// Collection: 'users'
// Documents linked to WordPress User ID
export interface User {
  id: string;            // matches WP User ID
  name: string;
  avatar: string;
  role: UserRole;
  tenantId: string;      // For Multi-tenancy SaaS isolation
  isOnline?: boolean;
  phoneNumber?: string;  // For OTP Auth
  email?: string;        // For Google Auth
}

// Collection: 'conversations'
// ID Pattern: {adminId}_{employeeId} (Direct) OR {uuid} (Group)
export interface Conversation {
  id: string;
  type: 'direct' | 'group'; // NEW: Distinguish types
  name?: string;            // NEW: For Group Chats
  participants: string[];   // User IDs
  lastMessage: string;
  lastMessageTimestamp: number;
  unreadCount: number;
  recipientName?: string;   // Hydrated on client side (Direct only)
  recipientAvatar?: string; // Hydrated on client side (Direct only)
}

// Sub-collection: 'conversations/{convId}/messages'
export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  read: boolean;
  isBroadcast?: boolean; // Traceability: was this from a blast?
  // Media Attachments
  type: 'text' | 'image' | 'file';
  attachmentUrl?: string;
  attachmentName?: string;
}

// Collection: 'broadcast_lists'
export interface BroadcastList {
  id: string;
  name: string;
  ownerId: string;
  memberIds: string[]; // List of Employee IDs
}

// ---------------------------------------------------------
// App Internal State Types
// ---------------------------------------------------------

export interface AppState {
  currentUser: User | null;
  activeConversationId: string | null;
  view: 'chats' | 'broadcasts';
}