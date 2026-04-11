# yAI - Intelligent Learning System

An intelligent, self-interpretable, xAI-based learning system designed to empower learners with personalized insights and knowledge graphs.

This repository consists of:
- **Frontend**: A modern, sleek Next.js application tailored for rich user experiences.
* **Backend**: A reliable Node.js Express server that manages authentication, integrates with the YouTube API, and handles user sessions.

---

## Prerequisites

Before you run the project, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

You also need a `.env` file in the root of the project with your Google OAuth credentials:
```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
REDIRECT_URI=http://localhost:5005/auth/callback
YOUTUBE_API_KEY=your_api_key
SESSION_SECRET=some_random_secret_for_development
PORT=5005
FRONTEND_URL=http://localhost:3000
```
*(Make sure to replace the placeholder values with your actual Google Cloud Console credentials).*

---

## 🚀 How to Run the Project

You will need to open **two separate terminal windows** to run the frontend and backend simultaneously.

### 1. Run the Backend

The backend server relies on Express to handle OAuth flows and YouTube secure API calls.

1. Open your terminal and navigate to the project directory:
   ```bash
   cd path/to/UntrainedModels
   ```
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Install the required Node.js dependencies:
   ```bash
   npm install
   ```
4. Start the backend server:
   ```bash
   node server.js
   ```
   *You should see a message indicating the server is running on `http://localhost:5005`.*

### 2. Run the Frontend

The front-facing UI is built with Next.js and styled seamlessly with Tailwind CSS.

1. Open a **new, separate terminal tab/window** and navigate to your project root.
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
3. Install the required Next.js dependencies:
   ```bash
   npm install
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *You should see a message indicating the app is ready on `http://localhost:3000`.*

---

## 🎯 Usage / Verification

1. Open a web browser and go to [http://localhost:3000](http://localhost:3000).
2. Click **Get Started** or **Get started for free** to visit the sleek Login page.
3. Select **Continue with Google** to authorize the application. Provide permissions to view your YouTube account details.
4. Once authorized, you will be automatically redirected to the **Dashboard**, where your raw YouTube JSON profile dataset will be flawlessly displayed.
5. In your local workspace under the `backend/` directory, you will notice a newly generated `youtube_profile.json` file where the API payload has been seamlessly saved.
