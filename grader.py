import os
import json
import re
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from e2b_code_interpreter import Sandbox
from anthropic import Anthropic
from sqlalchemy.orm import Session
from database import Grade, create_tables, get_db
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables on startup
create_tables()

ANTHROPIC_KEY = os.getenv("ANTHROPIC_KEY", "your-key-here")
E2B_KEY = os.getenv("E2B_KEY", "your-key-here")

client = Anthropic(api_key=ANTHROPIC_KEY)

LEVEL_PROMPTS = {
    "beginner": "This is a beginner student. Be encouraging, simple, and focus on whether it works. Don't nitpick style.",
    "intermediate": "This is an intermediate student. Expect correct syntax and logic. Mention code quality and edge cases.",
    "advanced": "This is an advanced student. Hold them to high standards. Critique efficiency, style, error handling, and best practices."
}

LANGUAGE_CONFIG = {
    "python":     {"emoji": "🐍"},
    "javascript": {"emoji": "🌐"},
    "typescript": {"emoji": "💙"},
    "java":       {"emoji": "☕"},
    "cpp":        {"emoji": "⚡"},
}

class CodeSubmission(BaseModel):
    student_name: str
    student_email: str
    lesson_id: int
    lesson_title: str
    student_code: str
    assignment_task: str
    level: str = "beginner"
    language: str = "python"

@app.post("/grade")
async def grade_submission(submission: CodeSubmission, db: Session = Depends(get_db)):
    print(f"🚀 Grading for {submission.student_name} | {submission.lesson_title} [{submission.level}] [{submission.language}]")

    if submission.level not in LEVEL_PROMPTS:
        raise HTTPException(status_code=400, detail="Invalid level")
    if submission.language not in LANGUAGE_CONFIG:
        raise HTTPException(status_code=400, detail=f"Supported languages: {list(LANGUAGE_CONFIG.keys())}")

    # 1. RUN IN SANDBOX
    try:
        with Sandbox.create(api_key=E2B_KEY) as sbx:
            execution = sbx.run_code(submission.student_code, language=submission.language)
            stdout = "\n".join(execution.logs.stdout)
            stderr = "\n".join(execution.logs.stderr)
            output = stdout if stdout else stderr
        print(f"✅ Sandbox output: {output[:50]}...")
    except Exception as e:
        print(f"❌ Sandbox Crash: {e}")
        return {"score": 0, "feedback": f"Sandbox error: {e}"}

    # 2. ASK CLAUDE
    try:
        level_instruction = LEVEL_PROMPTS[submission.level]
        message = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=300,
            system=f"You are a TikTok coding coach grading {submission.language} code. {level_instruction} Return ONLY a JSON object with 'score' (int) and 'feedback' (string). No conversational text.",
            messages=[{
                "role": "user",
                "content": f"Language: {submission.language}\nTask: {submission.assignment_task}\nCode: {submission.student_code}\nOutput: {output}"
            }]
        )

        raw_ai_text = message.content[0].text
        print(f"📝 Claude: {raw_ai_text}")
        cleaned = re.sub(r"```json|```", "", raw_ai_text).strip()
        result = json.loads(cleaned)

    except Exception as ai_error:
        print(f"⚠️ AI Error: {ai_error}")
        auto_score = 100 if "Error" not in output and output.strip() != "" else 0
        result = {
            "score": auto_score,
            "feedback": f"Sandbox Result: {output}. (AI feedback warming up!)"
        }

    # 3. SAVE TO DATABASE
    try:
        grade = Grade(
            student_name=submission.student_name,
            student_email=submission.student_email,
            lesson_id=submission.lesson_id,
            lesson_title=submission.lesson_title,
            language=submission.language,
            level=submission.level,
            score=result["score"],
            feedback=result["feedback"],
            code_submitted=submission.student_code,
            submitted_at=datetime.utcnow()
        )
        db.add(grade)
        db.commit()
        print(f"💾 Saved grade for {submission.student_name}: {result['score']}/100")
    except Exception as db_error:
        print(f"⚠️ DB Error: {db_error}")

    return {
        **result,
        "level": submission.level,
        "language": submission.language,
    }

# 4. NEW ENDPOINTS

@app.get("/grades/{student_email}")
async def get_student_grades(student_email: str, db: Session = Depends(get_db)):
    grades = db.query(Grade).filter(Grade.student_email == student_email).order_by(Grade.submitted_at.desc()).all()
    return [
        {
            "id": g.id,
            "lesson_id": g.lesson_id,
            "lesson_title": g.lesson_title,
            "language": g.language,
            "level": g.level,
            "score": g.score,
            "feedback": g.feedback,
            "submitted_at": g.submitted_at.isoformat(),
        }
        for g in grades
    ]

@app.get("/grades/{student_email}/summary")
async def get_student_summary(student_email: str, db: Session = Depends(get_db)):
    grades = db.query(Grade).filter(Grade.student_email == student_email).all()
    if not grades:
        return {"total_submissions": 0, "average_score": 0, "lessons_attempted": 0, "best_score": 0}

    scores = [g.score for g in grades]
    lessons_attempted = len(set(g.lesson_id for g in grades))

    return {
        "total_submissions": len(grades),
        "average_score": round(sum(scores) / len(scores)),
        "lessons_attempted": lessons_attempted,
        "best_score": max(scores),
    }