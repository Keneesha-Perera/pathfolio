# Pathfolio

An AI-powered career portfolio tracker for developers — track your skills and projects, visualize your growth, and get AI-generated feedback on your readiness for a target role.

**🔗 Live app:** https://pathfolio-phi.vercel.app
**📝 Sign up directly:** https://pathfolio-phi.vercel.app/signup

## Features

- **Authentication** - secure signup/login with hashed passwords (bcrypt) and JWT sessions
- **Skills tracking** - add, edit, and remove skills with your own proficiency level and category
- **Projects tracking** - full CRUD for projects, with tech stack tags and links
- **AI Skill Gap Analyzer** - enter a target role and get an AI-generated readiness score, strengths, gaps, and a learning path, grounded in your real profile data (powered by Groq / Llama 3.3)
- **Skill visualization** - radar and bar charts of your skills by category and proficiency
- **Public directory** - browse all users, searchable by skill
- **Account settings** - update your name, email, and password
- **Ownership-based authorization** - you can only edit or delete your own data, enforced on the backend

## Tech Stack

**Frontend**
- Next.js (React, TypeScript)
- Tailwind CSS

**Backend**
- Node.js, Express, TypeScript
- PostgreSQL with Prisma ORM
- JWT authentication, bcrypt password hashing
- Groq API for AI-powered analysis

**Deployment**
- Frontend: Vercel
- Backend + Database: Railway

## Project Structure

```
pathfolio/
├── frontend/   # Next.js app (UI)
└── backend/    # Express API (auth, database, AI integration)
```

## Running Locally

**Prerequisites:** Node.js, PostgreSQL, a free Groq API key ([console.groq.com](https://console.groq.com))

**1. Clone the repo**
```bash
git clone https://github.com/Keneesha-Perera/pathfolio.git
cd pathfolio
```

**2. Backend setup**
```bash
cd backend
npm install
```
Create a `.env` file in `backend/`:
```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/pathfolio
JWT_SECRET=your_random_secret
GROQ_API_KEY=your_groq_api_key
PORT=5050
```
Then run:
```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

**3. Frontend setup**
```bash
cd frontend
npm install
```
Create a `.env.local` file in `frontend/`:
```
NEXT_PUBLIC_API_URL=http://localhost:5050/api
```
Then run:
```bash
npm run dev
```

Visit `http://localhost:3000`.

## Database Schema

A relational schema with a many-to-many relationship between users and skills:

- **User** — has many Projects, many Skills (via UserSkill)
- **Skill** — shared across all users, has many Users (via UserSkill)
- **UserSkill** — join table linking a User and a Skill, storing per-user proficiency and category
- **Project** — belongs to a User, includes a tech stack array and optional link

## Author

Built by Keneesha Perera as a portfolio project.
