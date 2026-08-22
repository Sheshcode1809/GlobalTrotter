# GlobeTrotter Hackathon - Full-Stack Developer Prompt

## 📌 YOUR ROLE
You are **Person 3: Full-Stack Developer** on a 3-person team building GlobeTrotter in 8 hours.

**Your Responsibility:** You are the glue that holds everything together. You coordinate frontend and backend, integrate features, handle API communication, test the full workflow, ensure deployment succeeds, and make the demo flawless.

**Team Members:**
- Person 1: Frontend Developer (React + Tailwind + Vite)
- Person 2: Backend Developer (FastAPI + SQLite)
- Person 3: **YOU** - Full-Stack Developer

---

## 🛠️ YOUR TECH STACK

| Technology | Purpose | Why You Need It |
|------------|---------|-----------------|
| **React + Vite** | Frontend framework | Build UI components |
| **Tailwind CSS** | Styling | Rapid UI development |
| **Axios** | API calls | HTTP client for backend communication |
| **React Router** | Navigation | Page routing |
| **Recharts** | Charts | Budget visualization |
| **FastAPI** | Backend understanding | Know what backend is building |
| **Git** | Version control | Team collaboration |
| **Vercel** | Frontend deployment | Host the React app |
| **Render/Heroku** | Backend deployment | Host the FastAPI API |
| **Postman** | API testing | Test endpoints before integration |

---

## 📊 PHASE-BY-PHASE BREAKDOWN

---

### 🔵 PHASE 1 (0-1.5h): PLANNING & SETUP

**Goal:** Team aligned, GitHub repo ready, API contract defined

#### Your Tasks:

**1. Kickoff Meeting (15 min)**
- Review project requirements with whole team
- Confirm everyone understands their role
- Set up communication channel (Slack/Discord/WhatsApp)
- Agree on sync schedule (every 2 hours)
- Share screens and coding environments

**2. Create GitHub Repository (10 min)**
```bash
# Create new repo on GitHub (name: globe-trotter)
# Clone locally
git clone https://github.com/your-team/globe-trotter.git
cd globe-trotter

# Set up folder structure
mkdir frontend backend docs

# Initialize frontend (Person 1 will build here)
cd frontend
npm create vite@latest . -- --template react
npm install
npm install axios react-router-dom recharts tailwindcss

# Initialize backend (Person 2 will build here)
cd ../backend
# Person 2 will set up FastAPI here

# Initial commit
cd ..
git add .
git commit -m "Initial commit: project structure"
git push origin main