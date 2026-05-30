# 🌊 Ground Station Telemetry Dashboard

Welcome to my submission for the Software Intern Assignment! This is a full-stack data processing and visualization dashboard built to monitor telemetry and camera data from an underwater robotic vehicle. 

🚀 **[Try the Live Dashboard Here](https://assignment-heronics.vercel.app/)** 🎥 **[Watch the Video Walkthrough](https://drive.google.com/file/d/1PiDTraU5Vfl5CL1ZS2bY6IGmEzgbeCVx/view?usp=sharing)**

## 📖 The Project
Behind the scenes, Python handles the heavy mathematical calculations, calculating spherical distances and aligning imperfect timestamps. On the frontend, a React dashboard brings that data to life, allowing users to interact through the vehicle's mission path and view synchronized camera frames in real-time.

## ✨ Key Features
* **Data Processing (Python):**
  * Calculates exact travel distances across GPS coordinates using the **Haversine formula**.
  * Evaluates mission health by tracking packet loss and computing speed metrics.
  * Synchronizes unaligned camera timestamps with the nearest telemetry record using `pandas.merge_asof`.
* **Interactive Dashboard (React + TypeScript):**
  * Renders a 2D map trajectory using `react-leaflet`.
  * Clickable waypoints reveal real-time vehicle status (Speed, Depth, Battery, Signal Strength).
  * Displays synchronized camera frames matched to each waypoint along with the exact $\Delta t$ synchronization error.
  * Clean dark-mode UI styled with **Tailwind CSS**.

## 🛠 Tech Stack
* **Data Engine:** Python 3, Pandas
* **Frontend:** React, TypeScript, Vite, Tailwind CSS, React-Leaflet
* **Deployment:** Vercel

## 🗂 Repository Structure
```text
ground-station-assignment/
│
├── data/                      # Raw CSV datasets
├── task_1/           # Python script for mission statistics
├── task_2/                # Python script for timestamp synchronization
└── task3/           # Vite/React frontend application
```

## 🚀 How to Run Locally
If you'd like to run the project from scratch, here is how to get it going.

### 1. The Data Pipeline
The Python scripts use dynamic pathing, so you can run them directly from the root directory. The pre-processed JSON data is already included in the frontend folder, but to run the math yourself:

```bash
# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the scripts from the root directory
python task_1/task1.py
python task_2/task2.py
```

Updating the Dataset (Architecture Note)
If you modify or replace the raw CSV files in the data/ folder, you will need to run the Python scripts above and then manually place the newly generated JSON files inside the task3/src/data/ folder. Why this approach? This architectural decision was made to ensure the frontend is entirely decoupled from the Python scripts. In a real-world production environment, the React frontend would be separated and would fetch this JSON data from a backend server or API, rather than relying on local file generation.

### 2. The Frontend Dashboard
To boot up the React application locally:

```bash
cd task3
npm install
npm run dev
```
Open http://localhost:5173/ in your browser to view the GCS dashboard.

---

Developed by Ujjwal Parashar