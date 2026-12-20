# Mini Social Post Application

A mobile-first MERN social feed inspired by the TaskPlanet social page.

## Features

- JWT signup, login, logout, and protected routes
- Public feed with pagination and "All Posts" / "My Posts" filters
- Text-only, image-only, and text-plus-image posts
- Optimistic likes with server synchronization and rollback
- Inline comments and likes dialogs
- Cloudinary uploads with Base64 fallback on ephemeral hosts
- Responsive Material UI feed and mobile bottom navigation

## Tech Stack

- Frontend: React, Vite, Material UI, Emotion, Axios, React Router
- Backend: Node.js, Express, Mongoose, Multer, Cloudinary, bcryptjs, JWT
- Database: MongoDB Atlas

## Repository Structure

```text
/
├── backend/
├── frontend/
└── README.md
```

Only `users` and `posts` MongoDB collections are used. Likes and comments live as embedded subdocuments in `posts`.

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas or a local MongoDB instance

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Set `MONGO_URI` and `JWT_SECRET` in `backend/.env`. The API starts on port `5000` by default.

### Frontend

In a separate terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

Backend:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- Optional `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

Frontend:

- `VITE_API_URL` (include `/api`)

Without Cloudinary variables, uploaded JPEG, PNG, WEBP, and GIF images up to 3 MB are stored as Base64 data URLs in MongoDB.

## MongoDB Atlas Deployment

1. Create a cluster and database user.
2. Add `0.0.0.0/0` under Network Access for initial Render access, or restrict it when your hosting IP policy allows.
3. Copy the connection string and set it as `MONGO_URI` in Render.

## Render Backend Deployment

1. Create a new Web Service from this repository.
2. Set the root directory to `backend`.
3. Use `npm install` as the build command and `npm start` as the start command.
4. Add `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL=https://society.vercel.app`.
5. Optionally add Cloudinary variables.
6. Deploy and test `https://society-yhm8.onrender.com/api/posts`.

## Vercel Frontend Deployment

1. Import the repository in Vercel.
2. Set the root directory to `frontend`.
3. Vercel uses the production API URL in `frontend/.env.production` by default. You can also set `VITE_API_URL=https://society-yhm8.onrender.com/api` in Vercel's Environment Variables.
4. Deploy.
5. Confirm the backend `CLIENT_URL` exactly matches `https://society.vercel.app`.
