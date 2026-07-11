# Transfer & Deployment Guide

This guide will walk you through unzipping this codebase, setting up a fresh Git repository, and deploying the Full-stack Typeform Clone to Vercel (Frontend) and Render (Backend).

## Step 1: Unzip and Initialize Git
When you extract the zip file, it will be a clean folder without any prior Git history.

1. Unzip the project folder and open it in your terminal.
2. Initialize a fresh Git repository:
   ```bash
   git init
   ```
3. Add all the files and make your first commit:
   ```bash
   git add .
   git commit -m "Initial commit"
   ```
4. Create a new repository on your GitHub account.
5. Push the code to your new GitHub repository:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

---

## Step 2: Deploy Backend to Render

We will deploy the Python FastAPI backend to Render.com using the built-in SQLite database.

1. Go to [Render](https://render.com/) and create a new **Web Service**.
2. Connect your GitHub account and select the repository you just pushed.
3. Configure the Web Service:
   - **Name:** `typeform-backend` (or whatever you prefer)
   - **Environment:** `Python`
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Click **Create Web Service**.
5. Wait for the build to finish. Once it's live, copy the assigned `.onrender.com` URL (e.g., `https://typeform-backend-xyz.onrender.com`). Keep this URL for the frontend step!

> **Note on SQLite:** Since Render uses an ephemeral filesystem on free tiers, SQLite databases will be wiped if the server goes to sleep or restarts. For a production app, consider connecting a free PostgreSQL database like Supabase or Render Postgres, but SQLite works perfectly for standard assignment submissions and testing!

---

## Step 3: Deploy Frontend to Vercel

We will deploy the Next.js React frontend to Vercel.

1. Go to [Vercel](https://vercel.com/) and click **Add New Project**.
2. Import the same GitHub repository.
3. Configure the Project:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `frontend`
4. Open the **Environment Variables** section and add the following:
   - **Name:** `NEXT_PUBLIC_API_URL`
   - **Value:** `<Your Render URL from Step 2>` (e.g. `https://typeform-backend-xyz.onrender.com`)
5. Click **Deploy**.

## Step 4: Test it out!

Once Vercel finishes building, it will give you a live URL for your frontend.
1. Click the Vercel link to open your live application.
2. Test creating a form, adding questions, and hitting "Publish".
3. Open the public form link and submit a response.
4. Check the Results tab to see your response recorded.

Congratulations! Your Typeform Clone is live!
