# WaitFree

A real-time virtual queue and client flow management system built with the MERN stack and Socket.IO. Businesses and hosts can create live queues, manage active turn numbers, and notify waiting users automatically when their turn approaches.

**Live Demo:** [wait-free-prod.vercel.app](https://wait-free-prod.vercel.app)  
**Backend API:** [waitfree-prod.onrender.com](https://waitfree-prod.onrender.com/)

## ✨ Key Features
- **Real-Time Queue Updates:** Instant synchronization of active turn numbers and queue positions using Socket.IO.
- **Secure Authentication:** Role-aware access with JWT stored in HttpOnly cookies (configured for cross-origin production deployment with `SameSite: "none"` and CORS rules).
- **Turn Alerts & Notifications:** Mobile-friendly turn alerts using audio cues, vibration patterns, and Web Push notifications via VAPID keys, plus automatic room exit when `currentNumber` passes a user's ticket.
- **Database Integrity:** Mongoose partial unique indexes scoped to active room members to prevent duplicate entries without blocking past users from rejoining later.
- **Clean Responsive UI:** Built with React and Tailwind CSS, including protected routes, landing sections, and streamlined navigation.

## 🛠️ Tech Stack
- **Frontend:** React, Tailwind CSS, Axios, Socket.IO Client (Deployed on Vercel)
- **Backend:** Node.js, Express.js, Socket.IO, Web Push (VAPID), JWT (Deployed on Render)
- **Database:** MongoDB & Mongoose

## 💻 Local Setup

1. Clone the repository:
   git clone https://github.com/TanmayMankar/WaitFree_prod.git
   cd WaitFree_prod

2. Install dependencies inside both your backend and frontend folders:
   npm install

3. Create a `.env` file in your backend folder with your MongoDB URI, JWT secret, client URL, and VAPID keys.

4. Start the backend and frontend servers:
   npm run dev

## 👤 Author
**Tanmay Mankar** — [GitHub](https://github.com/TanmayMankar) · [LinkedIn](https://www.linkedin.com/in/tanmay-mankar/)
