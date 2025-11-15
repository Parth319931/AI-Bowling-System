🏏 AI Bowling Action Analyzer

A Mini-Project for analyzing cricket bowling action using computer vision, pose detection, and phase segmentation.

This system allows a user to upload a bowling video or keypoints CSV, after which the backend processes it and returns insights such as:
✔ Bowling phases (Run-up, Approach, Delivery, Follow-through)
✔ Key event frames (Back Foot Contact, Front Foot Contact, Release)
✔ Joint angles (Elbow, Front Knee)
✔ Wrist speed & Hip Y-movement graphs
✔ Action-based suggestions & feedback

The frontend visualizes the data with timeline, graphs, and suggestions.

🚀 Features
🧠 Backend (Flask)

Accepts video / CSV file upload

Handles uploads up to 200MB

Auto-deletes temporary files after processing

Includes CORS support for frontend communication

Currently returns stubbed sample output (ready for ML integration)

Fully prepared for integration with teammate A’s segmentation model

💻 Frontend (Vite + React)

Clean UI with file uploader

Sends file to Flask backend using REST API

Displays:

Phase timeline

Event markers

Angle metrics

Dynamic canvas-based line plots

Bowling suggestions

Uses TailwindCSS for styling

No external chart libraries (only vanilla canvas)

📁 Project Structure

mini_project/
│
├── backend/
│ ├── app.py # Flask backend
│ ├── utils.py # Angle, speed helpers
│ ├── requirements.txt # Backend dependencies
│ ├── tmp/ # Auto-created temp upload folder
│ └── sample_data/
│ ├── sample_keypoints_corbin_front.csv
│ └── sample_video.mp4
│
└── AI_BOWLING_UI/ # Vite React frontend
├── src/
│ ├── api.js
│ ├── App.jsx
│ └── components/
│ └── Analyze.jsx
└── index.html

⚙️ Installation & Setup
🔧 Backend Setup (Flask)
cd backend

# Create virtual environment

python -m venv venv

# Activate (Windows)

.\venv\Scripts\Activate.ps1

# Install dependencies

pip install -r requirements.txt
pip install flask-cors # If not already installed

▶️ Run Backend
python app.py

Backend will run at:
http://127.0.0.1:9000

Test it:
curl http://127.0.0.1:9000/health
💻 Frontend Setup (Vite + React)
cd AI_BOWLING_UI
npm install
npm run dev

Frontend runs at:

http://127.0.0.1:5173

🔄 End-to-End Flow

User opens frontend and selects a video or CSV

Frontend uploads file → POST /analyze

Backend processes file

Returns JSON:

phases

events

angles

wrist_speed

hip_y

suggestions

Frontend visualizes the output with timeline + line plots

📌 API Details
POST /analyze

Request:
Multipart form-data:

file: <video.mp4 | keypoints.csv>

Response Structure (stubbed):

{
"phases": [
{"name": "runup", "start_frame": 0, "end_frame": 120},
{"name": "approach", "start_frame": 120, "end_frame": 200},
{"name": "delivery", "start_frame": 200, "end_frame": 250},
{"name": "follow_through", "start_frame": 250, "end_frame": 300}
],
"events": {
"back_foot": 118,
"front_foot": 121,
"release": 141
},
"angles": {
"elbow_at_release": 42.5,
"front_knee_at_release": 32.1
},
"wrist_speed": {
"frames": [...],
"values": [...]
},
"hip_y": {
"frames": [...],
"values": [...]
},
"suggestions": [
"Maintain straighter front leg",
"Good elbow angle at release",
"Improve hip stability"
]
}

🧩 Component Highlights
src/api.js

Handles communication with backend:

export async function analyzeFile(file) {
const form = new FormData();
form.append("file", file);

const res = await fetch("http://localhost:9000/analyze", {
method: "POST",
body: form,
});

if (!res.ok) throw new Error("Backend error");
return res.json();
}

src/components/Analyze.jsx

File input

Analyze button

Displays results

Draws wrist speed & hip-y graphs using canvas

🌱 Future Improvements

Integrate MediaPipe or custom phase segmentation model

Support frame-by-frame visual overlays

Generate video with drawn skeleton + phase markers

Add injury-risk detection

Store user uploads & history
