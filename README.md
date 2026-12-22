# 🌾 KrishiHaat — Client

### Smart Agricultural Marketplace

**KrishiHaat** is a modern digital agricultural marketplace designed to connect farmers, agricultural operators, and buyers through a unified online platform.

The platform makes agricultural product discovery, crop management, and purchasing easier through a user-friendly interface and smart digital features.

[![Live Website](https://img.shields.io/badge/Live-Website-16A34A?style=for-the-badge)](https://krishihaat-nine.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38BDF8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

---

## ✨ Key Features

- **User Authentication:** Secure registration and login system.
- **Role-Based Dashboards:** Separate experiences for Admin, Operator, and User.
- **Crop Marketplace:** Browse and explore available agricultural products.
- **Batch Management:** View and manage agricultural product batches.
- **Order Management:** Place orders and track purchasing activities.
- **Google Authentication:** Google sign-in integration.
- **AI Integration:** Smart agricultural assistance.
- **Responsive Interface:** Designed for desktop, tablet, and mobile devices.
- **Payment Integration:** Supports the configured payment workflow.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | UI development |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| JavaScript | Application logic |
| Fetch API | Backend communication |
| Google OAuth | Authentication |
| Vercel | Deployment |

## 📁 Project Structure

```text
client/
├── public/
├── src/
│   ├── app/
│   │   ├── components/
│   │   ├── login/
│   │   ├── register/
│   │   └── dashboard/
│   ├── lib/
│   └── ...
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
└── tsconfig.json
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/nawrin30/KrishiHaat-client.git
```

### 2. Navigate to the project

```bash
cd KrishiHaat-client
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the client root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

Replace the placeholder with your actual Google Client ID.

### 5. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 🌐 Live Deployment

**Frontend:** https://krishihaat-nine.vercel.app

The frontend is deployed using Vercel.

## 🔗 Backend Repository

The frontend communicates with the KrishiHaat backend API.

**Backend GitHub:**  
https://github.com/nawrin30/KrishiHaat-server

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Client ID |

Never commit private credentials or sensitive environment variables.

## 👩‍💻 Developer

**Nawrin Tarannum**

- GitHub: [@nawrin30](https://github.com/nawrin30)

---

<p align="center">
  Made with ❤️ for smarter agriculture.
</p>