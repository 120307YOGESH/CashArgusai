
# ARGUS AI – Clash of Clans Base Analyzer

<p align="center">
  <b>Analyze the Base. Understand the Weakness. Plan the Attack.</b>
</p>

<p align="center">
  An AI-powered Clash of Clans village analyzer using computer vision, deep learning, and strategic analysis.
</p>

<p align="center">
  <a href="https://argusclashai.lovable.app/">
    <b>🌐 Visit Live Website</b>
  </a>
</p>

---

## 🌐 Live Demo

**Website:** https://argusclashai.lovable.app/

ARGUS AI is publicly accessible through its web application and is free for everyone to access.

## 🚀 Project Overview

ARGUS AI is an intelligent Clash of Clans base analysis system designed to automate village screenshot analysis.

Using a custom-trained YOLO object detection model, the system identifies buildings, recognizes building levels where possible, analyzes defensive layouts, detects potential weaknesses, and recommends suitable attack strategies.

Users can upload a village screenshot and obtain structured analytical information instead of manually inspecting every building and defensive structure.

## 🎯 Problem Statement

Analyzing a Clash of Clans village requires players to manually:

- Identify buildings and defensive structures.
- Determine building levels.
- Understand defensive positioning and coverage.
- Identify vulnerable areas in the base.
- Select appropriate troops and spells.
- Develop an effective attack strategy.

This process requires time, experience, and game knowledge.

ARGUS AI addresses this challenge by automating village analysis using artificial intelligence and computer vision.

## 💡 Key Features

### 1. AI-Based Building Detection

- Detects multiple buildings from a single village screenshot.
- Uses a custom-trained YOLO object detection model.
- Generates bounding boxes around detected structures.
- Provides detection confidence scores.

### 2. Building-Level Recognition

- Identifies building levels where supported by the trained model.
- Uses building-level detection classes.
- Handles uncertain predictions through confidence-based validation.

### 3. Defensive Layout Analysis

- Analyzes the positions and arrangement of buildings.
- Evaluates defensive structures and their properties.
- Identifies potential weaknesses in the village layout.

### 4. Intelligent Attack Recommendations

- Recommends suitable troops.
- Suggests spells where applicable.
- Identifies important defensive structures to prioritize.
- Generates attack directions and strategic steps.

### 5. Structured Analysis Reports

- Town Hall information.
- Building names and quantities.
- Building levels where identifiable.
- Detection confidence scores.
- Defensive weaknesses.
- Recommended troops and spells.
- Attack strategy and explanations.

### 6. GPU Acceleration

- Supports NVIDIA GPU inference through CUDA.
- Automatically selects an available GPU.
- Falls back to CPU when GPU execution is unavailable.
- Includes CPU retry handling for GPU memory errors.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Core application development |
| PyTorch | Deep learning framework |
| YOLOv8 | Object detection |
| Ultralytics | YOLO model implementation |
| OpenCV | Image processing |
| NumPy | Numerical operations |
| PySide6 | Desktop application interface |
| FastAPI | Python web API |
| Uvicorn | API server |
| JSON | Structured game database |

## 🏗️ System Architecture

```text
          Village Screenshot
                  |
                  v
           Image Processing
                  |
                  v
          YOLO Object Detection
                  |
                  v
          Building Identification
                  |
                  v
             Game Database
                  |
                  v
             Layout Analysis
                  |
             +----+----+
             |         |
             v         v
       Weakness     Strategy
        Analysis   Generation
             |         |
             +----+----+
                  |
                  v
            Analysis Report
```

## 📁 Project Structure

```text
ARGUS_AI/
│
├── argus/
│   ├── analysis/
│   ├── database/
│   ├── dataset/
│   ├── detection/
│   ├── imaging/
│   ├── ui/
│   ├── config.py
│   ├── pipeline.py
│   └── __init__.py
│
├── backgrounds/
├── dataset/
├── models/
│   ├── argus_best.pt
│   ├── metrics.json
│   ├── model_info.json
│   └── README.txt
│
├── reference_images/
├── runs/
├── tests/
│
├── main.py
├── web_backend.py
├── train.py
├── evaluate.py
├── dataset_tool.py
├── requirements.txt
├── install.bat
├── train_model.bat
├── train_model_full.bat
└── README.md
```

## 🧠 AI Model

ARGUS AI uses a custom-trained YOLO object detection model.

**Model location:**

`models/argus_best.pt`

The current model contains **90 recognized building classes**.

The detection system:

- Loads the trained YOLO model.
- Validates model classes against the game database.
- Detects buildings and their locations.
- Generates bounding boxes and confidence scores.
- Uses GPU acceleration when available.
- Supports CPU fallback.

The model does not generate artificial detections when a valid trained model is unavailable.

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10, 3.11, or 3.12 recommended.
- Windows, Linux, or macOS.
- Git (optional).
- Trained ARGUS AI model.
- NVIDIA GPU with CUDA support (optional).

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd ARGUS_AI
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

### 3. Activate the Environment

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 4. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 5. Verify the Model

Ensure that the trained model is available:

```text
models/argus_best.pt
```

## ▶️ Running the Application

### Desktop Application

```bash
python main.py
```

### Command-Line Analysis

```bash
python main.py --cli base.png
```

Specify the target Town Hall:

```bash
python main.py --cli base.png --th 5
```

Specify the attacker's Town Hall:

```bash
python main.py --cli base.png --th 5 --my-th 5
```

The command-line interface generates a JSON analysis report.

## 🌐 Web API

ARGUS AI includes a FastAPI backend that allows a web frontend to communicate with the existing Python AI engine.

The API reuses the existing detection model, database, and analysis pipeline.

### Install API Dependencies

```bash
python -m pip install fastapi uvicorn python-multipart
```

### Start the Backend

```bash
python -m uvicorn web_backend:app --host 127.0.0.1 --port 8000
```

### API Documentation

```text
http://127.0.0.1:8000/docs
```

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check backend availability |
| GET | `/status` | Check AI model status |
| POST | `/analyze` | Upload and analyze a village screenshot |

**Note:** The API backend is configured for local execution. Public website access to the AI analysis requires the Python backend to be deployed or securely connected to the website.

## 📊 Analysis Output

ARGUS AI generates structured information containing:

- Town Hall identification.
- Detected building names.
- Building levels where identifiable.
- Building quantities.
- Detection confidence.
- Defensive weaknesses.
- Recommended troops and spells.
- Attack directions and strategic steps.
- Processing time and computing device.

## 🔬 Dataset and Training

The project includes tools for managing datasets, training the YOLO model, and evaluating model performance.

| File | Purpose |
|---|---|
| `train.py` | Model training |
| `evaluate.py` | Model evaluation |
| `dataset_tool.py` | Dataset management |
| `train_model.bat` | Training launcher |
| `train_model_full.bat` | Full training launcher |

The structured game database provides information about buildings, building levels, Town Hall requirements, troops, and spells.

## 🔮 Future Enhancements

- Expand support for additional Town Hall levels.
- Improve building detection accuracy.
- Enhance building-level recognition.
- Improve defensive weakness analysis.
- Generate more advanced attack recommendations.
- Integrate the complete AI backend with the public website.
- Add analysis history and downloadable reports.
- Improve visualization of detected buildings.
- Develop advanced performance monitoring.

## 🎯 Project Objectives

1. Automate Clash of Clans village screenshot analysis.
2. Apply computer vision to identify buildings and defenses.
3. Recognize building levels where possible.
4. Analyze defensive layouts and identify weaknesses.
5. Generate intelligent attack recommendations.
6. Reduce manual effort in village analysis.
7. Provide an accessible AI-powered analysis platform.

## 🏁 Conclusion

ARGUS AI demonstrates how artificial intelligence, computer vision, and deep learning can be applied to strategy-game analysis.

By combining custom-trained YOLO object detection, image processing, a structured game database, geometric layout analysis, and strategic recommendation logic, ARGUS AI transforms village screenshots into meaningful analytical insights.

Its modular architecture allows the AI engine, database, desktop interface, and web API to evolve independently.

---

<p align="center">
  <b>ARGUS AI</b><br>
  Analyze the Base. Understand the Weakness. Plan the Attack.
</p>

**Project Domain:** Artificial Intelligence and Computer Vision  
**Primary Application:** Clash of Clans Base Analysis  
**Core Model:** Custom-trained YOLO object detection  
**Backend:** Python and FastAPI  
**Live Website:** https://argusclashai.lovable.app/
