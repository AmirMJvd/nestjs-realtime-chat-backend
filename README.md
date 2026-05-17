# Real-Time Chat Engine (NestJS + Socket.io)

A robust backend for a chat application supporting Private, Group, and Channel communications.

## 🚀 Features
- **Real-time Messaging**: Powered by Socket.io.
- **Role-based Access Control**: Owner, Admin, and Member roles.
- **Room Management**: Support for Private chats, Groups, and Channels.
- **Secure**: Integrated with JWT Authentication.
- **Database**: PostgreSQL with TypeORM and Transaction support.
- **Pagination**: Optimized message fetching.
- **Online Presence**: Real-time online user count tracking.

## 🛠 Tech Stack
- NestJS (Node.js framework)
- TypeORM (PostgreSQL)
- Socket.io (WebSockets)
- Class-validator & Class-transformer

## 📋 Installation
1. Clone the repo: `git clone <repo-url>`
2. Install dependencies: `npm install`
3. Configure `.env` file (see `.env.example`)
4. Run in dev mode: `npm run start:dev`

## 📡 Socket Events
- `newMessage`: Listen for new messages in a room.
- `messageUpdated` / `messageRemoved`: Listen for edits/deletes.
- `onlineCount`: Get the real-time count of online users.

## 🏗 Production Deployment
- Build: `npm run build`
- Start: `npm run start:prod`
