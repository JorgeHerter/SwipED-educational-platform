import os
import re
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from e2b_code_interpreter import Sandbox
from anthropic import Anthropic
from dotenv import load_dotenv
app = FastAPI()

# 2. Add this block right below app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # This allows your browser to talk to the server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. SECURITY BEST PRACTICE: 
# Use environment variables, but for now, keep your NEW keys here 
# inside a separate .env file later.
# 1. Load the variables from the .env file
load_dotenv()

# 2. Replace your old ANTHROPIC_KEY and E2B_KEY lines with these:
ANTHROPIC_KEY = os.getenv("ANTHROPIC_API_KEY")
E2B_KEY = os.getenv("E2B_API_KEY")

# 3. (Optional but recommended) Add a quick check to make sure they loaded
if not ANTHROPIC_KEY or not E2B_KEY:
    print("❌ Critical Error: API keys not found in .env file!")

client = Anthropic(api_key=ANTHROPIC_KEY)

class CodeSubmission(BaseModel):
    student_code: str
    assignment_task: str
    level: str = "beginner"
    language: str = "python"

LEVEL_PROMPTS = {
    "beginner": "Grade the student's code based on the following prompt.",
    "intermediate": "Grade the student's code based on the following prompt.",
    "advanced": "Grade the student's code based on the following prompt.",
}

LANGUAGE_CONFIG = {
    "python":     {"emoji": "🐍", "comment": "# your code here"},
    "javascript": {"emoji": "🌐", "comment": "// your code here"},
    "typescript": {"emoji": "💙", "comment": "// your code here"},
    "java":       {"emoji": "☕", "comment": "// your code here"},
    "cpp":        {"emoji": "⚡", "comment": "// your code here"},
}

@app.post("/grade")
async def grade_submission(submission: CodeSubmission):
    print(f"🚀 Starting Grade for: {submission.assignment_task} [{submission.level}] [{submission.language}]")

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

        print(f"✅ Sandbox finished. Output: {output[:50]}...")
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
        print(f"📝 Raw Claude response: {raw_ai_text}")
        cleaned = re.sub(r"```json|```", "", raw_ai_text).strip()
        return {**json.loads(cleaned), "level": submission.level, "language": submission.language}

    except Exception as ai_error:
        print(f"⚠️ AI Error: {ai_error}")
        auto_score = 100 if "Error" not in output and output.strip() != "" else 0
        return {
            "score": auto_score,
            "level": submission.level,
            "language": submission.language,
            "feedback": f"Sandbox Result: {output}. (AI feedback warming up!)"
        }