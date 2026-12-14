# 🛡️ CyberSentinel AI
### AI-Powered Cyber Threat Intelligence Platform

**Detect. Analyze. Defend.**

CyberSentinel AI is an AI-powered cybersecurity platform designed to identify suspicious activities and potential cyber threats by analyzing security logs. It combines web technologies, database management, and machine learning to make security monitoring easier and more efficient.

---

## 📌 Project Overview

CyberSentinel AI allows authenticated users to upload security log files in JSON format. The platform validates the uploaded data, stores security logs in MongoDB, and uses an Artificial Intelligence engine to identify unusual activities.

The system provides threat classifications, severity levels, risk scores, explanations, and security recommendations through an interactive dashboard.

The main objective is to help users understand suspicious activities and monitor security events from a single platform.

---

## 🎯 Objectives

- Identify unusual activities from security logs.
- Detect potential cybersecurity threats using machine learning.
- Provide threat severity levels and risk scores.
- Display security events through an interactive dashboard.
- Monitor security alerts and attack timelines.
- Provide explanations and recommendations for detected threats.

---

## ✨ Key Features

### 1. User Authentication
- Secure user registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.

### 2. Security Dashboard
- Overview of security events.
- Threat severity statistics.
- Threat activity visualization.
- Recent security alerts.

### 3. Security Log Upload
- Upload security logs in JSON format.
- Validate uploaded log data.
- Store valid logs in MongoDB.
- Detect duplicate events using event IDs.

### 4. Real-Time Monitoring
- Live security alerts using Socket.IO.
- Real-time dashboard updates.
- Attack timeline visualization.

### 5. AI-Based Threat Analysis
- Anomaly detection using the Isolation Forest algorithm.
- Threat classification.
- Risk score generation.
- Threat explanations and security recommendations.

### 6. Settings
- Display account information.
- Show platform and technology information.
- Display authentication status.

---

## 🛠️ Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| AI Engine | Python |
| AI Framework | FastAPI |
| Machine Learning | Scikit-learn |
| Anomaly Detection | Isolation Forest |
| Database | MongoDB Atlas |
| Database ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcrypt |
| Real-Time Communication | Socket.IO |
| HTTP Client | Axios |

---

## 🏗️ System Architecture

CyberSentinel AI consists of three main application layers.

### 1. Frontend Layer
Developed using React and Tailwind CSS.

Responsibilities:
- User login and authentication interface.
- Security dashboard.
- Security log upload.
- Live alerts and attack timeline.
- AI threat analysis results.

### 2. Backend Layer
Developed using Node.js and Express.js.

Responsibilities:
- User authentication and authorization.
- API request handling.
- Security log validation.
- MongoDB database operations.
- Communication with the AI engine.
- Real-time event broadcasting using Socket.IO.

### 3. AI Engine Layer
Developed using Python and FastAPI.

Responsibilities:
- Analyze security log data.
- Detect unusual activities using Isolation Forest.
- Classify potential threats.
- Generate risk scores.
- Provide explanations and recommendations.

### Database
MongoDB Atlas stores user information and security logs.

---

## 🔄 Working Process

1. The user logs into CyberSentinel AI.
2. The user uploads a JSON security log file.
3. The backend validates the uploaded data.
4. Valid security logs are stored in MongoDB.
5. The backend sends suitable log data to the AI engine.
6. The AI engine analyzes the data and identifies unusual activities.
7. The analysis results are returned to the backend.
8. The dashboard displays threat information, severity, risk scores, and recommendations.
9. New security events are shared through real-time alerts.

---

## 📂 Project Structure

The project is organized into three main parts:

```text
CyberSentinel-AI/
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── Login.jsx
│       └── Login.css
│
├── backend/
│   ├── models/
│   │   └── SecurityLog.js
│   ├── routes/
│   │   ├── uploadRoutes.js
│   │   └── ...
│   ├── services/
│   │   └── aiService.js
│   ├── middleware/
│   └── server.js
│
└── AI-Engine/
    ├── Python application files
    └── requirements.txt
```

*Note: The structure above shows the main project components. Actual filenames and folders may differ in your local project.*

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- Python 3
- MongoDB Atlas account
- Git (optional)

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd CyberSentinel-AI
```

### Step 2: Setup the Backend

```bash
cd backend
npm install
```

Configure the backend environment variables in a `.env` file according to the variable names used in your backend configuration.

Required configuration includes:
- MongoDB connection URI
- JWT secret
- Backend port
- AI service URL

Start the backend using the start script configured in `package.json`, for example:

```bash
npm start
```

Backend address:

`http://localhost:5000`

### Step 3: Setup the AI Engine

Open a new terminal and navigate to the AI engine folder.

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

Configure the AI service as required by the application and start FastAPI using the project's configured startup command.

AI engine address:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### Step 4: Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend address:

`http://localhost:5173`

---

## 🔌 Important API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get authenticated user information |

### Security Logs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/logs` | Add a security log |
| GET | `/api/logs` | Retrieve security logs |

### Log Upload

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Upload and analyze security log files |

### AI Analysis

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai/health` | Check AI engine status |
| POST | `/api/ai/analyze` | Analyze stored security logs |

### AI Engine

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | AI service information |
| GET | `/health` | AI engine health check |
| POST | `/analysis` | AI analysis endpoint |
| POST | `/analyze-logs` | Analyze security logs |

*Protected backend endpoints require a valid authentication token.*

---

## 📄 Sample Security Log Format

The platform accepts JSON files containing a `logs` array.

Example:

```json
{
  "logs": [
    {
      "event_id": "TEST001",
      "source_ip": "192.0.2.10",
      "destination_ip": "198.51.100.5",
      "login_attempts": 10,
      "failed_logins": 8,
      "bytes_sent": 5000,
      "port": 443,
      "protocol": "TCP",
      "event_type": "Suspicious Login Activity",
      "message": "Multiple failed login attempts detected"
    }
  ]
}
```

The uploaded logs are validated before being stored and processed.

---

## 🧠 Machine Learning Approach

CyberSentinel AI uses the **Isolation Forest** algorithm for anomaly detection.

Isolation Forest helps identify unusual patterns in security log data by separating observations that differ from normal behavior.

The AI engine analyzes relevant security log features, such as:

- Login attempts.
- Failed login attempts.
- Data transferred.
- Network port information.

The analysis helps identify potentially suspicious activities and generate threat-related information.

---

## 🧪 Testing

The project can be tested using:

- User registration and login.
- Valid security log uploads.
- Invalid JSON and missing-field validation.
- Invalid IP address validation.
- Invalid port validation.
- Failed login count validation.
- Duplicate event upload testing.
- AI engine availability testing.
- Real-time dashboard updates.
- AI threat analysis results.

---

## 🔐 Security Considerations

- Passwords are hashed using bcrypt.
- JWT authentication protects private API endpoints.
- Uploaded log files are validated.
- File upload size and file type restrictions are applied.
- User-specific security logs are retrieved using authentication.
- Environment variables are used for sensitive configuration.

**Important:** Never upload `.env` files, passwords, JWT secrets, or database credentials to a public GitHub repository.

---

## 🚀 Future Scope

The following improvements are planned for future development:

- Live network traffic monitoring.
- More advanced machine learning models.
- Automated incident response.
- Real-time security notifications.
- Integration with external threat intelligence sources.
- Improved security and scalability.

These are proposed future enhancements and are not claimed as currently implemented features.

---

## 👩‍💻 Project Team

| Team Member | Role |
|---|---|
| Shravani Pawar | AI / Machine Learning |
| M Santoshi | Backend Development and Integration |
| Gunjan Mane | Frontend Development |

**Project Guide:** Suraj Chopade

---

## 🎓 Project Information

**Project Name:** CyberSentinel AI

**Project Type:** AI-Based Cybersecurity Platform

**Domain:** Artificial Intelligence and Cybersecurity

**Project Year:** 2026

---

## 📌 Conclusion

CyberSentinel AI demonstrates how Artificial Intelligence and modern web technologies can work together to improve cybersecurity monitoring.

By combining security log validation, anomaly detection, database management, and real-time visualization, the platform helps users identify unusual activities and understand potential cyber threats.

**CyberSentinel AI – Detect. Analyze. Defend.**