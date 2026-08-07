# GitHub Replica (MERN Stack & Custom Version Control)

An advanced web application that replicates the core functionalities of GitHub (User Authentication, Repository Management, and a personalized Activity Timeline) and features a **custom, from-scratch Version Control System (VCS)** that pushes, pulls, and reverts project states using Amazon S3.

Built using the **MERN Stack** (MongoDB, Express, React, Node.js) and styled using GitHub's official **Primer Design System**.

*   **Live Website**: [GitHub Replica Web Portal](https://version-control-system-kappa.vercel.app)

---

## 🚀 Key Features

*   **User Authentication**: Secure signup and login using `bcryptjs` and JSON Web Tokens (JWT).
*   **Personalized Profile Dashboard**: 
    *   Dynamic **Contributions Heatmap** (trailing 12 months) highlighting actual database actions (creations and pushes) with authentic GitHub greens.
    *   Interactive **Edit Profile** inline editor to update your username and email in real-time.
*   **3-Column Dashboard Layout (Authentic GitHub UI)**:
    *   **Left Sidebar**: Your repositories list with search/filtering and a green "New" button.
    *   **Center Column**: Personalized chronological activity feed tracking your repo creations and pushes.
    *   **Right Sidebar**: Community events panel.
*   **Repository Detail Page**:
    *   **S3 Code Viewer**: Click on any pushed file in the repository file explorer to pop open a modal displaying the actual raw source code pulled dynamically from Amazon S3.
    *   **Danger Zone**: Instantly toggle repository visibility (Public/Private) or delete repositories.
*   **Custom Version Control System (VCS) CLI**:
    *   `init <repoId>` — Initialise a new repository and link it to your online database ID.
    *   `add <file>` — Stage a file for commit.
    *   `commit <message>` — Commit staged changes with a message.
    *   `push` — Upload commits/files to AWS S3 and update the website database list in real-time.
    *   `pull` — Retrieve and restore repository state from S3.
    *   `revert <commitID>` — Revert local project directory back to a specific commit state.

---

## 🛠️ Architecture & Tech Stack

### Backend
*   **Node.js & Express**: API routing and server-side logic.
*   **MongoDB & Mongoose**: Database for users, repositories, issues, and metadata.
*   **AWS SDK (v2)**: Interfaces with Amazon S3 for storing repository snapshots.
*   **Yargs**: Command-line interface parser for custom VCS commands.

### Frontend
*   **React & Vite**: Fast development server and components.
*   **Primer Design System (`@primer/react`)**: GitHub's official UI design system.
*   **Axios**: HTTP client for communication with the backend.
*   **React Router**: Client-side routing.
*   **React Heat Map**: Contributions map showing user activity.

---

## 💻 Local Setup and Installation

Follow these steps to run the application on your computer:

### Prerequisites
*   **Git** installed.
*   **Node.js** (v18+ recommended) and **npm** installed.
*   **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** cloud cluster.
*   **AWS Account** with an S3 bucket (for version control features).

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### Step 2: Configure the Backend (`backend-main`)
1. Navigate to the backend directory:
   ```bash
   cd backend-main
   ```
2. Create a file named `.env` and add the following configurations:
   ```env
   PORT=3002
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.kuv9a52.mongodb.net/githubclone?appName=Cluster0
   AWS_ACCESS_KEY_ID=your_aws_access_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret_key
   AWS_REGION=eu-north-1
   S3_BUCKET=sidjain-github-replica-v2
   JWT_SECRET_KEY=secret_key_for_github_replica
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend server:
   ```bash
   npm start
   ```

---

### Step 3: Configure the Frontend (`frontend-main`)
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend-main
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 🛠️ Using the Custom VCS CLI
The backend contains a command-line interface to perform custom version control operations.

To run VCS commands:
1. Navigate to the `backend-main` folder.
2. Run commands using `node index.js`:

*   **Initialize and Link Repository**:
    ```bash
    node index.js init <your-online-repository-id>
    ```
*   **Stage a File**:
    ```bash
    node index.js add <file_path>
    ```
*   **Commit Changes**:
    ```bash
    node index.js commit "Your commit message"
    ```
*   **Push Commits to S3 & Sync Web Portal**:
    ```bash
    node index.js push
    ```
    *(Note: Keep your local server running in a separate window using `npm start` while pushing to sync files with the website).*
*   **Pull Repository from S3**:
    ```bash
    node index.js pull
    ```
*   **Revert to a Specific Commit**:
    ```bash
    node index.js revert <commitID>
    ```
