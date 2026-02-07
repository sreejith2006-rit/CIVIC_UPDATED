# 🍃 MongoDB Atlas Setup Guide (Cloud Database)

Since you cannot run MongoDB locally, follow these steps to use the free cloud version.

## Phase 1: Create Account & Cluster
1.  **Go to:** [MongoDB Atlas Signup](https://www.mongodb.com/cloud/atlas/register).
2.  **Sign up** with Google or your email.
3.  You will be asked a few questions (Goal, Language, etc.). You can skip them.
4.  **Select a Plan:** Choose **"M0" (FREE)**.
5.  **Provider:** Choose `AWS` and a region close to you (e.g., `Mumbai` or `N. Virginia`).
6.  Click **"Create Deployment"** (or "Create Cluster").

## Phase 2: Create User & Security
1.  **Security Quickstart:**
    *   **Username:** `admin` (or whatever you want).
    *   **Password:** `admin123` (Pick a simple password you will remember).
    *   **Click "Create Database User".**
2.  **Network Access (IP Whitelist):**
    *   You will see "Where would you like to connect from?".
    *   Select **"Allow Access from Anywhere"** (or enter `0.0.0.0/0`).
    *   *Note: This ensures you can connect from any wi-fi.*
3.  Click **"Finish and Close"**.

## Phase 3: Get Connection String
1.  Go to your **Database** dashboard.
2.  Click the **"Connect"** button (next to your Cluster name).
3.  Select **"Drivers"** (Node.js, Go, Python, etc.).
4.  **Copy the Connection String.**
    *   It looks like: `mongodb+srv://admin:<db_password>@cluster0.abcd.mongodb.net/?retryWrites=true&w=majority`

## Phase 4: Connect Your Project
1.  Open your project in VS Code.
2.  Open the file: `server/.env`.
3.  **Paste** your connection string.
4.  **Replace** `<db_password>` with your actual password (remove the `<>`).

**Example:**
```env
MONGO_URI=mongodb+srv://admin:admin123@cluster0.abcd.mongodb.net/civic_link?retryWrites=true&w=majority
```

## Phase 5: Restart Server
1.  Stop your server (Ctrl+C in terminal).
2.  Run `npm run dev` again.
3.  You should see: `MongoDB Connected`.
