import os
import tempfile
from typing import List
 
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
from groq import Groq
 
# ==========================
# LOAD ENV
# ==========================
 
load_dotenv()
 
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
 
print("Gemini Loaded:", bool(GEMINI_API_KEY))
print("Groq Loaded:", bool(GROQ_API_KEY))
 
# ==========================
# FASTAPI
# ==========================
 
app = FastAPI(title="NextInterview API")
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
 
# ==========================
# GEMINI SETUP
# ==========================
 
gemini_model = None
 
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
 
    gemini_model = genai.GenerativeModel(
        "gemini-2.5-flash"
    )
 
# ==========================
# GROQ SETUP
# ==========================
 
groq_client = None
 
if GROQ_API_KEY:
    groq_client = Groq(
        api_key=GROQ_API_KEY
    )
 
# ==========================
# MODELS
# ==========================
 
class Message(BaseModel):
    role: str
    content: str
 
 
class ChatRequest(BaseModel):
    messages: List[Message]
    interview_title: str
    custom_instructions: str
    current_score: int
 
 
# Map a browser MIME type to the right file extension so the
# temp file we hand to Whisper matches its actual container format.
def suffix_for_content_type(content_type: str) -> str:
    if not content_type:
        return ".webm"
    content_type = content_type.lower()
    if "ogg" in content_type:
        return ".ogg"
    if "mp4" in content_type or "m4a" in content_type:
        return ".mp4"
    if "wav" in content_type:
        return ".wav"
    # default / most common case from MediaRecorder
    return ".webm"
 
 
# Map our frontend's BCP-47 codes (e.g. "en-US") to the plain
# ISO-639-1 codes Whisper expects (e.g. "en").
def whisper_language_code(bcp47_code: str) -> str:
    if not bcp47_code:
        return "en"
    return bcp47_code.split("-")[0].lower()
 
 
# ==========================
# TRANSCRIBE
# ==========================
 
@app.post("/api/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(...),
    # Optional: frontend can pass the selected "Listening Language"
    # (e.g. "en-US") so Whisper doesn't have to auto-detect it.
    language: str = Form(default="en-US"),
):
 
    if not groq_client:
        raise HTTPException(
            status_code=500,
            detail="Groq client not initialized"
        )
 
    try:
 
        print("Filename:", audio.filename)
        print("Content Type:", audio.content_type)
 
        content = await audio.read()
 
        print("Audio Size:", len(content))
 
        if len(content) == 0:
            raise HTTPException(
                status_code=400,
                detail="Empty audio file received"
            )
 
        suffix = suffix_for_content_type(audio.content_type)
 
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_audio:
 
            temp_audio.write(content)
            temp_audio_path = temp_audio.name
 
        # DEBUG: keep a copy so we can actually listen to what Whisper
        # received. This is temporary for diagnosing the transcription
        # issue — safe to remove once things are working again.
        debug_dir = os.path.join(os.path.dirname(__file__), "debug_audio")
        os.makedirs(debug_dir, exist_ok=True)
        debug_path = os.path.join(
            debug_dir, f"clip_{int(os.path.getmtime(temp_audio_path))}{suffix}"
        )
        import shutil
        shutil.copy(temp_audio_path, debug_path)
        print("Saved debug copy to:", debug_path)
 
        with open(temp_audio_path, "rb") as file:
 
            transcription = groq_client.audio.transcriptions.create(
                file=file,
                model="whisper-large-v3",
                response_format="text",
                # Reverted to auto-detect for now — forcing language="en"
                # correlated with transcripts getting cut to 2-3 words,
                # so we're isolating it as the suspect variable.
            )
 
        os.remove(temp_audio_path)
 
        print("TRANSCRIPTION:", transcription)
 
        return {
            "text": str(transcription).strip()
        }
 
    except HTTPException:
        raise
 
    except Exception as e:
 
        import traceback
        traceback.print_exc()
 
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
 
 
# ==========================
# CHAT
# ==========================
 
@app.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
 
    if not gemini_model:
        raise HTTPException(
            status_code=500,
            detail="Gemini model not initialized"
        )
 
    try:
 
        latest_message = (
            request.messages[-1].content
            if request.messages
            else "Start interview"
        )
 
        prompt = f"""
You are a Senior Technical Interviewer.
 
Interview Title:
{request.interview_title}
 
Instructions:
{request.custom_instructions}
 
Current Candidate Score:
{request.current_score}/10
 
Candidate's Answer:
{latest_message}
 
Your tasks:
 
1. Evaluate the candidate's answer.
2. Give a score out of 10.
3. Rewrite the candidate's answer into a professional interview answer.
4. Ask the NEXT interview question.
 
Return ONLY in this format:
 
SCORE:
8
 
PROFESSIONAL_ANSWER:
<Professional answer here>
 
NEXT_QUESTION:
<Next interview question here>
"""
 
        response = gemini_model.generate_content(prompt)
 
        result = response.text
 
        score = request.current_score
        professional_answer = ""
        next_question = ""
 
        try:
 
            if "SCORE:" in result:
                score_part = result.split("PROFESSIONAL_ANSWER:")[0]
                score = int(
                    float(
                        score_part.replace("SCORE:", "").strip()
                    )
                )
 
            if "PROFESSIONAL_ANSWER:" in result:
                professional_answer = (
                    result.split("PROFESSIONAL_ANSWER:")[1]
                    .split("NEXT_QUESTION:")[0]
                    .strip()
                )
 
            if "NEXT_QUESTION:" in result:
                next_question = (
                    result.split("NEXT_QUESTION:")[1]
                    .strip()
                )
 
        except Exception:
            professional_answer = result
            next_question = ""
 
        return {
            "score": score,
            "professional_answer": professional_answer,
            "next_question": next_question
        }
 
    except Exception as e:
 
        import traceback
        traceback.print_exc()
 
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
 
 
# ==========================
# RUN
# ==========================
 
if __name__ == "__main__":
 
    import uvicorn
 
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000
    )