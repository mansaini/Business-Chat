# Broadcast-to-Chat Implementation Guide

## 1. Overview
This solution uses **React** for the frontend to ensure a snappy, app-like experience and **NoSQL (Mocked as Firebase)** for the data layer. It is wrapped in a **WordPress Plugin** to allow easy embedding.

## 2. Core Logic (Broadcast-to-1:1)
The critical requirement was: *Admin sends to Group -> Employee receives as DM.*

This is handled in `services/chatService.ts` inside `sendBroadcast`.
1.  The Admin selects a `BroadcastList`.
2.  The code iterates through the `memberIds` of that list.
3.  For each member, it finds/creates a unique `Conversation` ID between the Admin and that specific Member.
4.  It inserts the message into that specific conversation's message stream.
5.  **Result:** The Employee sees a direct message from the Admin. They reply directly to the Admin.

## 3. Data Structure
Defined in `types.ts`.
- **Users**: Mapped to WP Users.
- **Conversations**: ID format `adminId_userId`.
- **Messages**: Stored inside conversations.

## 4. How to Deploy to WordPress

### Step 1: Build the React App
1.  Run `npm install`.
2.  Run `npm run build`.
3.  This creates a `build` folder.

### Step 2: Create Plugin Folder
1.  Go to `wp-content/plugins/`.
2.  Create a folder named `broadcast-chat`.
3.  Copy `plugin/broadcast-chat.php` into this folder.
4.  Copy the entire `build` folder from React into `wp-content/plugins/broadcast-chat/build`.

### Step 3: Activate & Use
1.  Log into WordPress Admin.
2.  Activate "Broadcast-to-Chat SaaS".
3.  Create a Page.
4.  Add the shortcode: `[employee-chat-app]`.
5.  Publish.

## 5. Transitioning to Real Firebase
The current code uses `MockChatService` in `services/chatService.ts`. To go live:
1.  Create a Firebase Project.
2.  Install Firebase SDK: `npm install firebase`.
3.  Replace `MockChatService` methods with Firestore calls:
    - `sendMessage` -> `db.collection('conversations').doc(id).collection('messages').add(...)`
    - `sendBroadcast` -> Use `db.batch()` to write to multiple conversation paths atomically.
