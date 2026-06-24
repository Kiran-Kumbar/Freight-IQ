# 🚛 FreightIQ - AI-Powered Logistics Platform

![FreightIQ Banner](https://via.placeholder.com/1200x300.png?text=FreightIQ+-+Logistics+Redefined)

> India's premier AI-powered transport management system. Built for modern fleets to optimize routes, track shipments in real-time, generate automated invoices, and manage drivers effortlessly.

## 🚀 Features

- **Live GPS Tracking**: Monitor every truck in real-time on interactive Mapbox maps.
- **Driver Portal**: Dedicated mobile-first web app for drivers to update trip statuses and upload PODs.
- **AI Analytics**: Intelligent business insights on top routes, driver performance, and revenue growth.
- **Digital LR & ePOD**: Create lorry receipts and collect delivery proof digitally.
- **Automated Invoicing**: Generate GST-compliant PDF invoices instantly.
- **Fleet Management**: Track truck utilization, maintenance status, and driver allocations.

## 💻 Tech Stack

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, Framer Motion, Recharts, Mapbox GL JS, Lucide React
- **Backend**: NestJS, MongoDB (Mongoose), Socket.IO, JWT Auth, PDFKit
- **Deployment**: Docker, Docker Compose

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

## 🛠️ Setup & Installation

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/freightiq.git
   cd freightiq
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
   npm run start:dev

   # Frontend
   npm run dev
   ```

5. **Seed the database:**
   ```bash
   cd backend
   npm run seed
   ```

### Docker Deployment

```bash
docker-compose up --build -d
```

## 📚 Default Credentials
After running the seed script, you can log in with:
- **Admin**: `admin@freightiq.com` / `Admin@123`
- **Driver**: `raju@freightiq.com` / `Admin@123`

---
*Built with ❤️ for Indian Transport Companies.*
