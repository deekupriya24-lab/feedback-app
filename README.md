# Masai Live - Student Feedback Portal

A beautiful, premium, and interactive full-stack feedback form web application featuring a modern glassmorphic UI, Express/Node.js backend, JSON file database, and automated Telegram bot notifications.

---

## Features

- **Modern UI**: Fully responsive glassmorphism theme with dark mode, glowing backgrounds, and elegant input fields.
- **Interactive Ratings**: Smooth custom-designed star rating selector with hover labels.
- **Data Persistence**: Automatically stores feedback records in a local JSON database file (`data/feedbacks.json`).
- **Telegram Notifications**: Instantly relays new submissions to your specified Telegram bot.
- **Validation**: Strict client-side and server-side validation rules.
- **Live Feed**: Displays recent student reviews dynamically.

---

## Local Development Setup

If you want to run this application locally, you will need **Node.js** installed on your system.

### Step 1: Install Node.js (If not already installed)
1. Download Node.js from the official website: [nodejs.org](https://nodejs.org/).
2. Run the installer and choose the LTS (Recommended) version. Make sure to check the box that says "Add to PATH".
3. Verify the installation by opening a command prompt or terminal and running:
   ```bash
   node -v
   npm -v
   ```

### Step 2: Configure Environment Variables
1. Open the project folder.
2. Locate the `.env` file and open it in a text editor (e.g. Notepad, VS Code).
3. Replace the placeholder values with your Telegram credentials:
   ```env
   PORT=5000
   TELEGRAM_BOT_TOKEN=your_bot_token_here
   TELEGRAM_CHAT_ID=your_chat_id_here
   ```
   *Note: See the section below if you don't have a Telegram Bot yet.*

### Step 3: Install Dependencies & Run
1. Open your terminal in the project folder and install required dependencies:
   ```bash
   npm install
   ```
2. Start the server in production mode:
   ```bash
   npm start
   ```
   Or start the server in watch/development mode (restarts automatically when code changes):
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to: **`http://localhost:5000`**

---

## How to Get Telegram Credentials

### 1. Generate `TELEGRAM_BOT_TOKEN`
1. Open Telegram and search for the official **@BotFather** bot.
2. Send the `/newbot` command and follow the prompts (give it a name and a username).
3. BotFather will output a long token (e.g., `123456789:ABCdefGhIJKlmNo...`). Copy this token.
4. **Important**: Click your bot's username link to open a chat and click **Start**. The bot cannot message you first; you must initiate contact.

### 2. Find your `TELEGRAM_CHAT_ID`
1. Search for **@userinfobot** or **@GetIDsBot** on Telegram.
2. Send any text message to it.
3. The bot will reply with your ID number (e.g. `987654321`). Copy this value.

---

## Deployment Steps

You can easily deploy this application for free on **Render** or **Railway**.

### Deploying on Render (Recommended)
1. Push your project code to a public or private GitHub repository.
2. Go to [Render.com](https://render.com/) and log in (you can sign up with GitHub).
3. Click **New** -> **Web Service**.
4. Select your GitHub repository.
5. Configure the service settings:
   - **Name**: `feedback-masai-live`
   - **Language**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Click **Advanced** and add these Environment Variables:
   - `TELEGRAM_BOT_TOKEN` = `your_bot_token_value`
   - `TELEGRAM_CHAT_ID` = `your_chat_id_value`
7. Click **Deploy Web Service**. Render will build the project and provide a public URL!

### Deploying on Railway
1. Push your code to GitHub.
2. Log in to [Railway.app](https://railway.app/).
3. Click **New Project** -> **Deploy from GitHub repo** and select your repository.
4. Once added, click on your service box, go to the **Variables** tab, and add your environment variables:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
5. Railway will automatically deploy it.
