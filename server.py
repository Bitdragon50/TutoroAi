import os
import re
import json
import logging
from typing import List, Optional
from pydantic import BaseModel, Field
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("tutoro-backend")

# Initialize FastAPI application
app = FastAPI(title="Tutoro GCSE AI Tutor Backend")

# Enable CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper to load Gemini API key and initialize client
_ai_client: Optional[genai.Client] = None

def get_ai_client() -> genai.Client:
    global _ai_client
    if _ai_client is None:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            # Check if there's a fallback or .env loaded value
            raise HTTPException(
                status_code=500,
                detail="GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets."
            )
        # Initialize Google GenAI client
        # In Python, the new SDK uses: client = genai.Client(api_key=...)
        # We can also add custom headers if desired
        _ai_client = genai.Client(api_key=api_key)
    return _ai_client

# --- Pydantic Data Schemas ---

class MessageItem(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[MessageItem]
    subject: Optional[str] = None
    topic: Optional[str] = None

class QuestionRequest(BaseModel):
    subject: Optional[str] = None
    examBoard: Optional[str] = None
    tier: Optional[str] = None
    topic: Optional[str] = None

class GradeRequest(BaseModel):
    question: dict
    userAnswer: str

class LessonRequest(BaseModel):
    subject: str
    topic: str
    examBoard: Optional[str] = None

class OcrRequest(BaseModel):
    imageBase64: str

# --- Gemini Structured Output Schemas ---

class TerminologyItem(BaseModel):
    word: str = Field(description="Scientific or mathematical term")
    definition: str = Field(description="Precise GCSE syllabus definition")

class CoreConceptItem(BaseModel):
    title: str
    explanation: str = Field(description="Dense, easy-to-understand physics, chemistry, biology, or math explanation.")
    formulaOrFact: Optional[str] = Field(None, description="Important equation or fundamental law if applicable. Leave blank if none.")

class CommonMistakeItem(BaseModel):
    mistake: str = Field(description="What students frequently do wrong in exams")
    correction: str = Field(description="What they should do instead to save marks")

class WorkedExample(BaseModel):
    question: str = Field(description="A standard 4 to 6 mark past-paper style question")
    stepByStepSolution: str = Field(description="Clear, step-by-step worked out solution showing formulas, working, and units.")
    examinerNote: str = Field(description="Pro tip from an examiner on how to format this specific answer.")

class QuizQuestionItem(BaseModel):
    questionText: str
    questionType: str = Field(description="Either 'multiple-choice' or 'short-answer'")
    options: List[str] = Field(description="4 options if multiple choice, empty list if short answer.")
    correctAnswer: str = Field(description="The correct choice or acceptable short answer string")
    explanation: str = Field(description="Why this answer is correct, explaining the underlying physics/chemistry/biology/math theory.")

class LessonPlan(BaseModel):
    title: str = Field(description="A catchy, clear GCSE Lesson Title")
    introduction: str = Field(description="A short, engaging intro linking this topic to real world applications.")
    keyTerminology: List[TerminologyItem] = Field(description="Key words that students must spell and define correctly to get marks.")
    coreConcepts: List[CoreConceptItem] = Field(description="Breakdown of the 2-3 most crucial conceptual building blocks.")
    commonMistakes: List[CommonMistakeItem]
    examChecklist: List[str] = Field(description="Specific command-word behaviors the examiners expect for this topic (e.g. 'State the unit for resistance').")
    workedExample: WorkedExample
    quizQuestions: List[QuizQuestionItem] = Field(description="A 3-question practice quiz to lock in the learning.")

class QuestionSchema(BaseModel):
    id: str = Field(description="A unique short random string ID")
    topic: str = Field(description="Specific curriculum subtopic")
    questionText: str = Field(description="The exam question. Be precise, technical, and match exam board style.")
    marks: int = Field(description="Marks allocated for this question, e.g. 1, 2, 3, 4, 6.")
    context: Optional[str] = Field("", description="Optional scenario context, experimental setup description, or data table if useful. Leave empty if none.")
    questionType: str = Field(description="Either 'multiple-choice' or 'short-answer'")
    options: List[str] = Field(default=[], description="List of 4 answer options if multiple-choice. Otherwise leave empty.")
    correctOption: Optional[str] = Field("", description="The exact correct option string if multiple-choice. Empty if short-answer.")
    examTips: str = Field(description="Specific advice on what examiners look for in this type of question.")
    sampleAnswer: str = Field(description="A perfect standard exemplary answer to achieve full marks.")
    markScheme: List[str] = Field(description="Step-by-step marking criteria indicating where marks are awarded (e.g. '1 mark for identifying...').")

class GradingSchema(BaseModel):
    marksAwarded: int = Field(description="Marks awarded based on the scheme, from 0 up to max marks available.")
    grade: str = Field(description="GCSE grade equivalency for this answer, e.g. Grade 9, Grade 7, Grade 4, or Grade 2")
    feedback: str = Field(description="Detailed, encouraging, and critical exam-style feedback explaining exactly where they got marks and how to improve.")
    stepByStepExplanation: str = Field(description="The step-by-step calculation or reasoning showing exactly how the final solution is derived, formatted with clear equations or logic.")
    matchingCriteria: List[str] = Field(description="List of criteria items from the mark scheme that the student successfully met.")

# --- API Endpoints ---

@app.post("/api/tutor/chat")
async def tutor_chat(req: ChatRequest):
    try:
        client = get_ai_client()
        
        system_instruction = (
            "You are 'Tutoro AI', an elite GCSE science and mathematics tutor specialized in AQA, Edexcel, and OCR boards. "
            "Your tone is encouraging, deeply knowledgeable, patient, and highly structured. "
            "Explain complex concepts using clear analogies, bold terms, worked examples, and GCSE marking vocabulary (e.g. 'independent variable', 'coefficient'). "
            "Ensure you write clear formulas on separate lines and structure your explanation in simple readable bullet points. "
            "If the user asks for a math or science concept, provide a mini worked example. Keep answers clear and engaging, and conclude with a quick practice question to test their understanding."
        )
        
        if req.subject:
            system_instruction += f" The student is currently studying GCSE {req.subject}."
        if req.topic:
            system_instruction += f" The current focus topic is {req.topic}."
            
        chat_prompt = ""
        for m in req.messages:
            speaker = "Student" if m.role == "user" else "Tutoro AI"
            chat_prompt += f"{speaker}: {m.content}\n"
        chat_prompt += "Tutoro AI:"
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=chat_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.7,
            )
        )
        
        return {"text": response.text or ""}
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tutor/generate-question")
async def generate_question(req: QuestionRequest):
    try:
        client = get_ai_client()
        
        prompt = (
            f"Generate a realistic GCSE exam question for:\n"
            f"Subject: {req.subject or 'Combined Science'}\n"
            f"Exam Board: {req.examBoard or 'AQA'}\n"
            f"Tier: {req.tier or 'Higher'}\n"
            f"Topic: {req.topic or 'Random suitable curriculum topic'}\n\n"
            f"The question MUST look exactly like a real past paper question. It should be either:\n"
            f"- A multiple-choice question (with 4 realistic distractor options)\n"
            f"- Or a short-answer written question worth between 1 and 6 marks.\n\n"
            f"Include context or a background scenario if appropriate (e.g., 'A student investigated the rate of reaction...', or 'A car travels along a straight road...')."
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=QuestionSchema,
                system_instruction="You are an expert GCSE Examiner for AQA, Edexcel, and OCR boards, specialized in drafting and editing official past paper questions.",
                temperature=0.8,
            )
        )
        
        # Parse output safely as JSON
        res_data = json.loads(response.text)
        return res_data
    except Exception as e:
        logger.error(f"Error in generate-question endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tutor/grade-answer")
async def grade_answer(req: GradeRequest):
    try:
        client = get_ai_client()
        
        question = req.question
        user_answer = req.userAnswer
        
        mark_scheme_str = "\n".join(question.get("markScheme", []))
        
        prompt = (
            f"Grade the student's answer for the following GCSE past-paper question:\n\n"
            f"QUESTION CONTEXT: {question.get('context') or 'None'}\n"
            f"QUESTION: {question.get('questionText')}\n"
            f"MARKS ALLOCATED: {question.get('marks')}\n"
            f"QUESTION TYPE: {question.get('questionType')}\n"
            f"SAMPLE PERFECT ANSWER: {question.get('sampleAnswer')}\n"
            f"EXAMINATION MARK SCHEME:\n{mark_scheme_str}\n\n"
            f"STUDENT'S SUBMITTED ANSWER:\n{user_answer}\n\n"
            f"Carefully evaluate the student's answer against the mark scheme. Be fair but accurate to GCSE standards.\n"
            f"Award appropriate marks and determine an equivalent GCSE grade range (e.g., 'Grade 9 equivalence', 'Grade 5 equivalence', etc.) for this answer.\n"
            f"Provide highly constructive feedback that directly references why marks were awarded or missed, and clear advice for improvement."
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GradingSchema,
                system_instruction="You are an official GCSE lead examiner marking students' actual past paper exam scripts. Be strict, detailed, but highly educational.",
                temperature=0.5,
            )
        )
        
        res_data = json.loads(response.text)
        return res_data
    except Exception as e:
        logger.error(f"Error in grade-answer endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tutor/generate-lesson")
async def generate_lesson(req: LessonRequest):
    try:
        client = get_ai_client()
        
        prompt = (
            f"Create a highly structured, personalized GCSE Lesson Plan / Study Guide:\n"
            f"Subject: {req.subject}\n"
            f"Topic: {req.topic}\n"
            f"Exam Board: {req.examBoard or 'AQA'}\n\n"
            f"The lesson plan must contain complete, dense, educational materials including equations, bullet-pointed summaries, definitions, tips, and common examiner traps. It should also include a 3-question interactive mini-quiz for immediate retrieval practice."
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=LessonPlan,
                system_instruction="You are an ultimate GCSE Syllabus Planner and Material Writer, capable of explaining STEM concepts beautifully with high-impact instructional text.",
                temperature=0.7,
            )
        )
        
        res_data = json.loads(response.text)
        return res_data
    except Exception as e:
        logger.error(f"Error in generate-lesson endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tutor/ocr")
async def ocr_transcription(req: OcrRequest):
    try:
        client = get_ai_client()
        
        image_b64 = req.imageBase64
        
        # Parse data URI scheme if present (e.g., data:image/png;base64,...)
        matches = re.match(r"^data:([a-zA-Z0-9]+/[a-zA-Z0-9-.+]+);base64,(.+)$", image_b64)
        mime_type = "image/png"
        data = image_b64
        
        if matches:
            mime_type = matches.group(1)
            data = matches.group(2)
            
        prompt = (
            "You are an expert OCR and handwriting transcription engine for GCSE scientific and mathematical work.\n"
            "Examine the handwriting in this image. It contains a student's handwritten answer or calculations for a math or science question.\n"
            "Accurately transcribe all words, scientific formulas, equations, coefficients, fractions, indices, or calculations written in the image.\n"
            "If there are formulas, write them clearly using standard symbols (e.g. y = mx + c, E = mc^2, CO2 + H2O -> H2CO3).\n"
            "Return ONLY the transcribed text. Do NOT add any intros, explanations, markdown code fences, headers, or metadata.\n"
            "If the drawing is empty or undecipherable, return 'No text detected'."
        )
        
        # Multimodal request in new SDK
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Part.from_bytes(
                    data=data,
                    mime_type=mime_type
                ),
                prompt
            ],
            config=types.GenerateContentConfig(
                temperature=0.1
            )
        )
        
        return {"text": (response.text or "").strip()}
    except Exception as e:
        logger.error(f"Error in OCR endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# --- Serve Static Assets / Production SPA Routing ---

dist_path = os.path.join(os.getcwd(), "dist")

# If production, mount StaticFiles and configure wildcard fallback
if os.environ.get("NODE_ENV") == "production":
    if os.path.exists(dist_path):
        app.mount("/assets", StaticFiles(directory=os.path.join(dist_path, "assets")), name="assets")
        
        @app.get("/{full_path:path}")
        async def serve_spa(full_path: str):
            # API requests should not hit SPA wildcard
            if full_path.startswith("api/"):
                raise HTTPException(status_code=404, detail="API route not found")
            
            # File requests check
            target_file = os.path.join(dist_path, full_path)
            if os.path.isfile(target_file):
                return FileResponse(target_file)
                
            # Default to index.html
            return FileResponse(os.path.join(dist_path, "index.html"))
    else:
        logger.warning("dist folder not found. SPA static serving disabled.")

if __name__ == "__main__":
    # Get port from env (default 3000) or check standard layout
    port = int(os.environ.get("PORT", 3000))
    # Run server
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=(os.environ.get("NODE_ENV") != "production"))
