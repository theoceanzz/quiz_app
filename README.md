# 🎓 QuizMaster — Full-Stack Online Quiz Platform

A production-ready quiz platform built with **React + Node.js + MongoDB**, featuring role-based access, real-time timers, automatic scoring, and analytics.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js (Vite), React Router, Axios, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Styling | Vanilla CSS (custom design system) |

---

## 📁 Project Structure

```
quiz-app/
├── backend/
│   ├── config/           # MongoDB connection
│   ├── controllers/      # Route logic (auth, quiz, result)
│   ├── middleware/        # JWT auth, error handler
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routers
│   ├── utils/            # Token generator
│   ├── server.js         # Entry point
│   └── .env              # Environment variables
└── frontend/
    └── src/
        ├── api/          # Axios instance + interceptors
        ├── components/   # Navbar, Timer, Loading, ProtectedRoute
        ├── context/      # AuthContext, ThemeContext
        ├── pages/
        │   ├── auth/     # Login, Register
        │   ├── student/  # Dashboard, QuizList, TakeQuiz, Result, History
        │   └── admin/    # Dashboard, CreateQuiz, EditQuiz, ManageQuizzes, Leaderboard
        └── styles/       # Global CSS design system
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/quiz-app.git
cd quiz-app
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create/update `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/quiz-app
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
NODE_ENV=development
```

Start the backend:
```bash
npm run dev      # development (nodemon)
npm start        # production
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The app runs at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## 🔑 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/profile` | ✅ | Get current user |
| GET | `/api/quizzes` | ✅ | List quizzes (paginated + search) |
| POST | `/api/quizzes` | Admin | Create quiz |
| PUT | `/api/quizzes/:id` | Admin | Update quiz |
| DELETE | `/api/quizzes/:id` | Admin | Delete quiz |
| POST | `/api/quizzes/:id/submit` | Student | Submit quiz answers |
| GET | `/api/results/my` | ✅ | User's result history |
| GET | `/api/results/leaderboard` | ✅ | Global leaderboard |
| GET | `/api/results/analytics` | Admin | Platform analytics |

---

## 👥 User Roles

### 🎓 Student
- Browse and search quiz library
- Take quizzes with countdown timer (auto-submit)
- View detailed results with correct/incorrect highlighting
- See explanations for each answer
- Track history and performance

### 🛠️ Admin
- Create/edit/delete quizzes
- Add questions with multiple options
- View analytics (score distribution charts)
- Monitor all student submissions
- Access leaderboard

---

## ✨ Features

- 🔐 JWT authentication with persistent sessions
- 🎭 Role-based routing (student / admin)
- ⏱️ Real-time countdown timer with auto-submit
- 📊 Analytics dashboard with Chart.js
- 🌙 Dark mode with localStorage persistence
- 🔍 Quiz search and difficulty filter
- 📄 Pagination for quizzes and results
- 🏆 Global leaderboard
- 📱 Responsive mobile design
- 🔔 Toast notifications

---

## 🚀 Deployment

### Backend — [Render](https://render.com)
1. Create new **Web Service**, connect your repo
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. Add environment variables in Render dashboard

### Frontend — [Vercel](https://vercel.com)
1. Import project from GitHub
2. **Framework Preset**: Vite
3. Update `src/api/axios.js` baseURL to your Render backend URL:
   ```js
   baseURL: 'https://your-app.onrender.com/api'
   ```

### Database — [MongoDB Atlas](https://cloud.mongodb.com)
1. Create free cluster
2. Get connection string
3. Set `MONGO_URI` in Render environment variables

---

## 📝 Default Admin Account

After running the server, register with `role: admin` via the Register page.

---

## 📄 License

MIT © 2024
