# 🚆 Train Ticket Booking Web Application

A full-stack web application for managing train seat reservations, featuring authentication, 2FA security, and real-time seat management.

## 📌 Overview

This project implements a complete reservation system where users can:
- View available train classes (first, second, economy)
- Monitor seat availability in real time
- Create and manage reservations
- Select seats manually or automatically
- Use Two-Factor Authentication (2FA) for enhanced security

## 🔐 Security Features

- User authentication with session management
- Optional Two-Factor Authentication (TOTP)
- 2FA required for first-class reservations
- Seat conflict detection and prevention
- Access control on user reservations

## 🖥️ Frontend

Built with React, the application includes:
- Dynamic seat grid visualization
- Interactive reservation interface
- Real-time seat state updates (available, occupied, requested)
- User-friendly UI components

Main components:
- `App` – Home page and seat overview
- `ReservationPage` – Reservation management
- `SeatGrid` – Interactive seat selection
- `LoginForm` – Authentication and 2FA
- `ReservationList` – User reservations

## ⚙️ Backend

REST API server handling:
- Authentication and sessions
- 2FA verification
- Seat availability and conflicts
- Reservation management

Main endpoints:
- `/api/sessions` – login & session handling
- `/api/2fa/verify` – TOTP verification
- `/api/classes` – train configurations
- `/api/reservations` – reservation management

## 🗄️ Database

Relational database with:
- Users (authentication + 2FA)
- Reservations
- Reserved seats with uniqueness constraints

## 🛠️ Technologies

- **Frontend:** React, JavaScript
- **Backend:** Node.js, Express
- **Database:** SQL
- **Security:** Authentication, TOTP-based 2FA
- **Other:** REST APIs

## 🎯 Key Features

- Secure reservation system with 2FA
- Real-time seat availability tracking
- Conflict detection (no double booking)
- Modular and scalable architecture

## 🚀 Future Improvements

- Role-based access control
- Rate limiting and security hardening
- Logging and monitoring integration
