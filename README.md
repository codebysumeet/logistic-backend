
 🚚 Smart Logistics Dashboard - Backend

Backend server for the AI-powered logistics and delivery tracking system. Built using Node.js, Express.js, MongoDB compass, and Socket.IO for real-time logistics updates.

✨ Features

- 📦 REST API for logistics operations
- 🚚 Real-time delivery updates
- 📍 Driver tracking system
- 📊 Analytics APIs
- 🤖 AI chatbot support
- 🔔 Socket.IO live communication
- 🗄 MongoDB Atlas integration
- 🌐 CORS-enabled APIs

---

🛠 Tech Stack

- Node.js
- Express.js
- MongoDB compass
- Mongoose
- Socket.IO
- dotenv
- cors


📂 Project Structure

BACKEND/
│
├── node_modules/
│
├── src/
│   │
│   ├── models/
│   │   ├── Driver.js
│   │   └── Order.js
│   │
│   ├── .env
│   ├── mcpServer.js
│   ├── server.js
│   └── simulator.js
│
├── .gitignore
├── package-lock.json
├── package.json
└── vercel.json



drivers=GET /api/drivers
orders=GET /api/orders
analytics=GET /api/analytics

These are screenshot of the how the map shown the shortest distance path and how web socket is used for communication 
<img width="1919" height="935" alt="Screenshot 2026-05-08 190501" src="https://github.com/user-attachments/assets/b24b9ca0-4c44-4515-9373-7929fcdefd3e" />
<img width="1919" height="797" alt="Screenshot 2026-05-08 190835" src="https://github.com/user-attachments/assets/027f6e18-b138-4a3d-95b5-c0f8863dfa9a" />
