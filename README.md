# Fullstack SQL Sandbox Platform

## Technology Stack

### Frontend
- **Framework**: [Next.js (React)] - Chosen for its robustness, easy unopinionated routing, and Server-Side Rendering (SSR) capabilities.
- **Code Editor**: [@monaco-editor/react] - Powers the SQL code editor interface, providing syntax highlighting and IDE-like capabilities right in the browser.


### Backend
- **Framework**: [Node.js] & [Express] - Provides a lightweight, fast, and scalable backend API to handle execution requests and workspace management.
- **Primary Database**: [MongoDB (Mongoose)] - Used as a flexible NoSQL store to keep track of user workspaces, assignments, and application-level metadata.
- **Sandbox Database**: [PostgreSQL (pg)] - Used specifically for executing the user's SQL queries. We use a schema-per-user isolation strategy, meaning each user's operations are sandboxed in their own PostgreSQL schema.
- **AI Integration**: [OpenAI API] - Used to generate contextual SQL hints for users who need help solving exercises.

---

##  Project Setup Instructions

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- Git

### 1. Start the Databases
The completely isolated MongoDB and PostgreSQL databases can be started via Docker:

```bash
cd backend
docker-compose up -d
```
This will spin up both the MongoDB container (port `27017`) and the PostgreSQL container (port `5432`) in the background.

### 2. Configure Environment Variables
Inside the `backend` directory, create a `.env` file:
Check example.env put your openai key

```bash
cd backend
touch .env
```
Copy and paste the variables listed in the example.env

### 3. Install Backend Dependencies & Start
Install the necessary packages and run the development server:

```bash
cd backend
npm install
npm run dev
```
The backend API should now be running on `http://localhost:5000`.

### 4. Install Frontend Dependencies & Start
Open a new terminal window/tab:

```bash
cd frontend
npm install
npm run dev
```
The Next.js frontend should now be running on `http://localhost:3000`.


##Architecture diag image.png

# sandbox
