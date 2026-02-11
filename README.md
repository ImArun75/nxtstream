# NxtStream - Premium Video Streaming Platform

NxtStream is a modern, responsive video streaming application that allows users to browse trending videos, save favorites, track watch history, and enjoy a premium viewing experience. Built with a **React** frontend and **Node.js/Express** backend, it features real-time viewer counts and secure user authentication.

## 🚀 Features

-   **User Authentication**: Secure Login & Registration using JWT (JSON Web Tokens).
-   **Video Playback**: High-quality video streaming with `react-player`.
-   **Categories**: Browse videos by **Trending**, **Gaming**, and **Home** feeds.
-   **Interactivity**:
    -   Like / Dislike videos.
    -   **Save Videos**: Bookmark videos to watch later.
    -   **Watch History**: Automatically tracks watched videos (with rearrange logic).
-   **Real-time Updates**: Live viewer count on video pages using **Socket.io**.
-   **Theme Support**: Toggle between **Light** and **Dark** modes (persisted in database).
-   **Responsive Design**: Fully optimized for mobile, tablet, and desktop.
-   **Database Persistence**: All user data (saved videos, history, theme) is stored in **PostgreSQL**.

---

## 🛠️ Technology Stack

### Frontend (Client)
-   **Core**: React (Class Components), Vite
-   **Styling**: Vanilla CSS (Responsive, Flexbox/Grid), Framer Motion (Animations)
-   **Routing**: React Router DOM (v6)
-   **State Management**: React Context API & HOCs (Higher-Order Components)
-   **Icons**: React Icons (Phosphor, FontAwesome)
-   **Utilities**: Date-fns, JS-Cookie, Socket.io-client

### Backend (Server)
-   **Core**: Node.js, Express.js
-   **Database**: PostgreSQL
-   **Real-time**: Socket.io
-   **Authentication**: BCrypt (Hashing), JWT (Tokens)
-   **Database Driver**: `pg` (node-postgres)

---

## 📂 Project Structure

The project is organized into two main directories at the root:

```
nxtstream/
├── client/           # React Frontend Application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── vite.config.js
│
├── server/           # Node.js Express Backend
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── index.js
│   └── socket.js
│
└── .gitignore        # Global gitignore
```

---

## ⚙️ environment Variables

You need to create a `.env` file in both `client` and `server` directories.

### Backend (`server/.env`)
```env
PORT=3005
CLIENT_URL=http://localhost:5173

# Database Configuration (PostgreSQL)
DB_USER=postgres
DB_HOST=localhost
DB_NAME=nxtstream_db
DB_PASSWORD=your_password
DB_PORT=5432

# Or usage DATABASE_URL for production
# DATABASE_URL=postgresql://user:password@host:port/dbname

JWT_SECRET=your_super_secret_jwt_key
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:3005/api
VITE_SOCKET_URL=http://localhost:3005
VITE_CCBP_TOKEN=your_jwt_token_for_mock_apis
```

---

## 🚀 Installation & Setup

### Prerequisites
-   Node.js (v18+)
-   PostgreSQL (Running locally or using a cloud provider like Render/Neon)

### 1. Setup Backend (Server)

1.  Navigate to the server directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the server (this will also initialize the database tables):
    ```bash
    npm run dev
    ```
    *Server runs on port 3005 by default.*

### 2. Setup Frontend (Client)

1.  Open a new terminal and navigate to the client directory:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Client:
    ```bash
    npm run dev
    ```
    *Client runs on http://localhost:5173 (or 5174).*

---

## 📦 Deployment

### Backend (Render/Railway)
1.  Push code to GitHub.
2.  Create a **Web Service** on Render connected to the `server` folder.
3.  Set **Build Command**: `cd server && npm install`
4.  Set **Start Command**: `cd server && node index.js`
5.  Add Environment Variables from your `server/.env`.

### Frontend (Vercel)
1.  Push code to GitHub.
2.  Import project in Vercel.
3.  Select `client` as the **Root Directory**.
4.  Framework Preset: **Vite**.
5.  Add Environment Variables (`VITE_API_URL` pointing to deployed backend URL).

---

## 📜 License

This project is created for the NxtWave assignment.
