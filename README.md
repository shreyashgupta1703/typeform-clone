# Typeform Clone

A fully functional, modern clone of Typeform featuring a drag-and-drop form builder, live previews, and a signature one-question-at-a-time respondent flow.

## Architecture Overview

This project is built using a modern, decoupled architecture:
- **Frontend**: Next.js 14 (App Router) with React, TypeScript, and Tailwind CSS.
- **Backend**: Python with FastAPI, providing a blazing fast REST API.
- **Database**: SQLite, interfaced via SQLAlchemy ORM.
- **State Management**: React Context API for global builder state.
- **Animations**: Framer Motion for smooth, Typeform-like question transitions.
- **Drag and Drop**: `@dnd-kit/core` and `@dnd-kit/sortable` for question reordering.

## Database Schema

The database uses a clean relational schema to manage forms and responses:

1. **Forms Table**
   - `id` (UUID, Primary Key)
   - `title` (String)
   - `status` (Enum: DRAFT, PUBLISHED)
   - `created_at`, `updated_at` (Datetime)

2. **Questions Table**
   - `id` (UUID, Primary Key)
   - `form_id` (UUID, Foreign Key -> Forms.id)
   - `type` (Enum: SHORT_TEXT, MULTIPLE_CHOICE, RATING, etc.)
   - `title` (String)
   - `description` (String, Optional)
   - `is_required` (Boolean)
   - `order_index` (Integer - used for sorting)
   - `options` (JSON - used for Multiple Choice choices, Rating scales, etc.)

3. **Responses Table**
   - `id` (UUID, Primary Key)
   - `form_id` (UUID, Foreign Key -> Forms.id)
   - `submitted_at` (Datetime)

4. **Answers Table**
   - `id` (UUID, Primary Key)
   - `response_id` (UUID, Foreign Key -> Responses.id)
   - `question_id` (UUID, Foreign Key -> Questions.id)
   - `value` (JSON - supports strings, numbers, or arrays for multi-select)

## Local Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic
   ```
4. Seed the database with sample data:
   ```bash
   python seed.py
   ```
5. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

### 2. Frontend Setup
1. Open a second terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`.

## Deployment Strategy

The application is designed to be easily deployed to modern cloud providers:

- **Frontend (Vercel)**: The Next.js frontend can be deployed directly to Vercel with zero configuration. You just need to set an environment variable `NEXT_PUBLIC_API_URL` pointing to the deployed backend.
- **Backend (Render / Railway)**: The FastAPI backend can be deployed as a Web Service on platforms like Render or Railway. A `requirements.txt` file should be generated, and the start command should be `uvicorn main:app --host 0.0.0.0 --port 10000`.
- **Database (PostgreSQL)**: For production deployments on ephemeral hosts like Render, it is highly recommended to upgrade the SQLite database to a managed PostgreSQL database (like Supabase or Neon) to ensure form data and responses persist across server restarts.
