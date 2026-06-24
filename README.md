<div align="center">

# 🚛 FreightIQ - AI-Powered Logistics Platform

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)

*India's premier AI-powered transport management system. Built for modern fleets to optimize routes, track shipments in real-time, generate automated invoices, and manage drivers effortlessly.*

</div>

---

## 📑 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Local Development](#local-development)
  - [Docker Deployment](#docker-deployment)
- [Default Credentials](#-default-credentials)
- [License](#-license)

---

## 🚀 Features

- **Live GPS Tracking**: Monitor every truck in real-time on interactive Mapbox maps.
- **Driver Portal**: Dedicated mobile-first web app for drivers to update trip statuses and upload PODs.
- **AI Analytics**: Intelligent business insights on top routes, driver performance, and revenue growth.
- **Digital LR & ePOD**: Create lorry receipts and collect delivery proof digitally.
- **Automated Invoicing**: Generate GST-compliant PDF invoices instantly.
- **Fleet Management**: Track truck utilization, maintenance status, and driver allocations.

## 💻 Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS, Framer Motion
- **Data Visualization**: Recharts, Mapbox GL JS
- **Icons**: Lucide React

### Backend
- **Framework**: NestJS
- **Database**: MongoDB (via Mongoose)
- **Real-time**: Socket.IO
- **Authentication**: JWT Auth
- **Utilities**: PDFKit for automated invoice generation

### DevOps
- **Containerization**: Docker, Docker Compose

## 🏗 Architecture

```text
+-------------------+       REST API       +-------------------+
|                   | <------------------> |                   |
|   Next.js (App)   |    WebSockets (Live) |   NestJS (API)    |
|   Tailwind UI     | <==================> |   Socket.IO       |
|                   |                      |                   |
+--------+----------+                      +--------+----------+
         |                                          |
         v                                          v
+-------------------+                      +-------------------+
|  Mapbox API       |                      |  MongoDB Database |
| (Routing & Maps)  |                      | (Mongoose Schema) |
+-------------------+                      +-------------------+
```

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://mongodb.com/) (Local or Atlas)
- [Docker](https://docker.com/) (optional, for containerized deployment)

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Kiran-Kumbar/Freight-IQ.git
   cd Freight-IQ
   ```

2. **Install dependencies:**
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```

3. **Configure Environment Variables:**
   - Create `.env` in the `backend` folder based on `.env.production.example`.
   - Create `.env.local` in the `frontend` folder with `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_MAPBOX_TOKEN`.

4. **Start the servers:**
   ```bash
   # Backend
   cd backend
   npm run start:dev

   # Frontend
   cd ../frontend
   npm run dev
   ```

5. **Seed the database (Optional but recommended):**
   ```bash
   cd backend
   npm run seed
   ```

### Docker Deployment

To spin up the entire stack using Docker:

```bash
docker-compose up --build -d
```

## 📚 Default Credentials
After running the seed script, you can log in with:
- **Admin**: `admin@freightiq.com` / `Admin@123`
- **Driver**: `raju@freightiq.com` / `Admin@123`

---
<div align="center">
  <i>Built with ❤️ for Indian Transport Companies.</i>
</div>
