# 📦 Zap Shift

<p align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=node.js)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-6-47A248?style=for-the-badge&logo=mongodb)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)
![Firebase](https://img.shields.io/badge/Firebase-Authentication-FFCA28?style=for-the-badge&logo=firebase)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge&logo=jsonwebtokens)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

</p>

A modern **full-stack parcel delivery management platform** designed to streamline logistics for individuals and businesses. Zap Shift enables users to book parcels, track deliveries, manage payments, and coordinate seamlessly between customers, riders, and administrators through a centralized and intuitive dashboard.

---

# 📖 Overview

Zap Shift is an end-to-end parcel delivery solution built with a modern web stack. The platform offers dedicated dashboards for **Users**, **Riders**, and **Administrators**, making parcel booking, delivery management, payment handling, and tracking simple and efficient.

The project focuses on delivering a fast, responsive, and user-friendly experience while maintaining secure authentication and role-based authorization.

---

# ✨ Features

## 🔐 Authentication

- Secure user registration and login
- Firebase Authentication
- JWT-secured backend APIs
- Protected routes
- Role-based authorization

## 📦 Parcel Management

- Book parcel deliveries
- Sender & receiver information
- Delivery pricing
- Parcel history
- Delivery status updates

## 📍 Parcel Tracking

- Real-time delivery status
- Track parcel progress
- Current parcel information

## 💳 Payment Management

- Online payment integration
- Paid / Unpaid status
- Payment history

## 🏍 Rider Dashboard

- View assigned deliveries
- Update delivery status
- Manage ongoing deliveries

## 🛠 Admin Dashboard

- Manage users
- Manage riders
- Manage parcels
- Monitor overall platform activity

## 📱 Responsive Design

- Mobile-first
- Tablet optimized
- Desktop friendly
- Modern and clean UI

---

# 👨‍💻 My Contribution

I primarily developed the **frontend** of Zap Shift while collaborating with the backend APIs to deliver a complete user experience.

### Responsibilities

- Designed and developed the complete React frontend
- Built reusable React components
- Created responsive layouts using Tailwind CSS
- Developed User Dashboard
- Developed Rider Dashboard
- Developed Admin Dashboard
- Integrated REST APIs
- Implemented Firebase Authentication
- Connected JWT-protected backend APIs
- Built parcel booking workflow
- Developed parcel tracking interface
- Implemented payment status management
- Protected private routes
- Optimized application performance and code reusability

---

# 🛠 Tech Stack

## Frontend

- React.js
- React Router
- Tailwind CSS
- DaisyUI
- TanStack Query
- Axios
- Firebase Authentication
- React Hook Form

## Backend

- Node.js
- Express.js
- MongoDB
- JWT Authentication
- CORS
- dotenv

---

# 📁 Project Structure

```text
zap-shift/
│
├── client/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── server/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   └── package.json
│
└── README.md
```

---

# 🚀 Getting Started

## Prerequisites

Make sure you have installed:

- Node.js (v16 or higher)
- MongoDB Atlas or Local MongoDB
- npm or yarn

---

## Installation

### Clone the repository

```bash
git clone https://github.com/mern-miraz/zap-shift.git

cd zap-shift
```

### Install Client

```bash
cd client

npm install

npm run dev
```

### Install Server

```bash
cd ../server

npm install

npm start
```

---

# 🔑 Environment Variables

## Server (`server/.env`)

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

DB_USER=your_database_username

DB_PASS=your_database_password

JWT_SECRET=your_jwt_secret
```

## Client (`client/.env.local`)

```env
VITE_API_URL=http://localhost:5000

VITE_FIREBASE_API_KEY=

VITE_FIREBASE_AUTH_DOMAIN=

VITE_FIREBASE_PROJECT_ID=

VITE_FIREBASE_STORAGE_BUCKET=

VITE_FIREBASE_MESSAGING_SENDER_ID=

VITE_FIREBASE_APP_ID=
```

---

# 👥 User Roles

| Role | Permissions |
|------|-------------|
| **User** | Book parcels, track deliveries, manage payments, and view parcel history |
| **Rider** | View assigned deliveries and update parcel status |
| **Admin** | Manage users, riders, parcels, and monitor platform activities |

---

# 🎯 Future Improvements

- Live rider location
- Push notifications
- Email notifications
- Delivery analytics dashboard
- Parcel rating and feedback
- Admin reports
- Dark mode
- Multi-language support

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository

2. Create a feature branch

```bash
git checkout -b feature/new-feature
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push your branch

```bash
git push origin feature/new-feature
```

5. Open a Pull Request

---

# ⭐ Support

If you found this project useful, consider giving it a **⭐ Star** on GitHub.

---

# 📄 License

This project is licensed under the **MIT License**.

---

# 👤 Author

## Mirazul Islam

**Frontend Developer | React.js Developer**

- **GitHub:** https://github.com/mern-miraz
- **Portfolio:** *(Coming Soon)*
- **LinkedIn:** *(Coming Soon)*

---

<p align="center">
Made with ❤️ using React, Node.js, Express, MongoDB, Firebase & JWT.
</p>
