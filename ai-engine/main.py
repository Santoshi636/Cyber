
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any

from ai_analyzer import analyze_logs
from attack_group_detector import detect_attack_groups

app = FastAPI(
    title="CyberSentinel AI",
    description="AI-powered Cyber Threat Detection API",
    version="1.0"
)


class LogRequest(BaseModel):
    logs: List[Dict[str, Any]]


@app.get("/")
def home():
    return {
        "message": "CyberSentinel AI is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/analysis")
def analysis():
    return {
        "message": "AI analysis API is ready."
    }


@app.post("/analyze-logs")
def analyze_security_logs(request: LogRequest):
    try:
        results = analyze_logs(request.logs)

        attack_groups = detect_attack_groups(results)

        return {
            "status": "success",
            "total_logs": len(results),
            "results": results,
            "attack_groups": attack_groups
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
