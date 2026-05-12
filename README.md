# FlashChat — Real-time Chat App

A full-stack real-time chat application built with React.js, Node.js, Socket.io, and MongoDB.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Zustand, Socket.io-client |
| Backend | Node.js, Express.js, Socket.io |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcryptjs |
| Styling | CSS Modules |

## Features

- Real-time messaging with Socket.io
- JWT authentication (register / login)
- Create and join chat rooms
- Typing indicators
- Online / offline presence
- Read receipts
- Emoji reactions on messages
- Message history with pagination

## Project Structure

```
chat-app/
├── server/          Node.js + Express + Socket.io backend
└── client/          React frontend
```

## Setup & Run

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or use MongoDB Atlas)

### 2. Server setup

```bash
cd server
npm install

# Copy env file and fill in your values
cp .env.example .env

# Start development server
npm run dev
```

The server runs on http://localhost:5000

### 3. Client setup

```bash
cd client
npm install
npm start
```

The client runs on http://localhost:3000

### 4. Environment variables (server/.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:3000
```

## Socket.io Events Reference

| Event | Direction | Payload | Description |
|---|---|---|---|
| `join_room` | client → server | `{ roomId }` | Join a room |
| `send_message` | client → server | `{ roomId, content }` | Send message |
| `receive_message` | server → client | Message object | New message broadcast |
| `typing` | client → server | `{ roomId }` | Start typing |
| `stop_typing` | client → server | `{ roomId }` | Stop typing |
| `user_typing` | server → client | `{ userId, username, roomId }` | Someone is typing |
| `user_stop_typing` | server → client | `{ userId, roomId }` | Someone stopped |
| `mark_read` | client → server | `{ roomId }` | Mark messages read |
| `react_message` | client → server | `{ messageId, emoji, roomId }` | Add/remove reaction |
| `reaction_updated` | server → client | `{ messageId, reactions }` | Reaction sync |
| `user_status` | server → client | `{ userId, isOnline }` | Presence update |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Rooms
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/rooms | Get user's rooms |
| GET | /api/rooms/public | Get all public rooms |
| POST | /api/rooms | Create room |
| POST | /api/rooms/:id/join | Join a room |

### Messages
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/messages/:roomId | Get room messages (paginated) |
| POST | /api/messages/:id/react | Toggle reaction |

## Extending the Project

Some ideas to take it further:
- Add file/image upload via Cloudinary
- Direct messages (1:1 private chat)
- Push notifications
- Message search
- User profiles and avatars
- Admin roles per room
- Deploy: backend on Railway, frontend on Vercel
