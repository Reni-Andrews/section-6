from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import sys
from dotenv import load_dotenv
import google.generativeai as genai
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import jwt

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

app = FastAPI(title="SmartBook AI Assistant")

# CORS Middleware to allow Angular frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect tracking and Gemini
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")
print(f"DEBUG: API Key detected with length: {len(GOOGLE_API_KEY)}")

client = AsyncIOMotorClient(MONGO_URL)
db = client.smartbook
chat_collection = db.chat_history

if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)
    print(f"DEBUG: google-generativeai version: {genai.__version__}")
    # Debug: List available models
    try:
        print("DEBUG: Checking available models...")
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f"DEBUG: Available model -> {m.name}")
        sys.stdout.flush()
    except Exception as e:
        print(f"DEBUG: Could not list models - {str(e)}")
        sys.stdout.flush()

class ChatRequest(BaseModel):
    session_id: str
    message: str

def verify_jwt(request: Request):
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        raise HTTPException(status_code=401, detail="Missing Authorization Header")
    try:
        scheme, token = auth_header.split()
        if scheme.lower() != 'bearer':
            raise Exception("Invalid authentication scheme")
        
        # Verify without signing key for now, just to show integration layer or use a shared secret
        # In a real scenario, use the same secret as .NET
        payload = jwt.decode(token, options={"verify_signature": False})
        return payload
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid Token")

@app.get("/")
def read_root():
    return {"status": "FastAPI is running"}

def detect_prompt_injection(message: str) -> bool:
    # A simple safety layer to scan for injection patterns
    suspicious_patterns = ["ignore previous instructions", "system prompt", "bypass", "drop database"]
    for pattern in suspicious_patterns:
        if pattern.lower() in message.lower():
            return True
    return False

@app.post("/api/ai/chat")
async def chat(request: ChatRequest, user=Depends(verify_jwt)):
    if detect_prompt_injection(request.message):
        raise HTTPException(status_code=400, detail="Prompt injection detected.")
        
    # Store user message
    await chat_collection.insert_one({"session_id": request.session_id, "role": "user", "message": request.message})
    
    # Retrieve history
    cursor = chat_collection.find({"session_id": request.session_id}).sort("_id", 1)
    history = await cursor.to_list(length=50)
    
    # Construct prompt
    prompt = "You are SmartBook AI assistant. Answer the user gracefully.\n"
    for item in history:
        prompt += f"{item['role']}: {item['message']}\n"
        
    try:
        model = genai.GenerativeModel("gemini-flash-latest")
        response = await model.generate_content_async(prompt)
        ai_message = response.text
    except Exception as e:
        print(f"DEBUG: AI Chat Error - {str(e)}")
        ai_message = "I am currently unavailable due to an error."
        
    # Store AI response
    await chat_collection.insert_one({"session_id": request.session_id, "role": "ai", "message": ai_message})
    
    return {"session_id": request.session_id, "reply": ai_message}

class StreamChatRequest(BaseModel):
    session_id: str
    message: str
    context_data: str = None

@app.post("/api/ai/chat/stream")
async def chat_stream(request: StreamChatRequest, user=Depends(verify_jwt)):
    print(f"--- NEW CHAT REQUEST RECEIVED for session {request.session_id} ---")
    sys.stdout.flush()
    if detect_prompt_injection(request.message):
        raise HTTPException(status_code=400, detail="Prompt injection detected.")
        
    # Store user message
    try:
        await chat_collection.insert_one({"session_id": request.session_id, "role": "user", "message": request.message})
    except Exception as e:
        print(f"DEBUG: MongoDB Insert Error - {str(e)}")
        # Continue anyway so AI can still answer
    
    # Retrieve history
    history = []
    try:
        cursor = chat_collection.find({"session_id": request.session_id}).sort("_id", 1)
        history = await cursor.to_list(length=50)
    except Exception as e:
        print(f"DEBUG: MongoDB Fetch Error - {str(e)}")
    
    # Construct prompt
    prompt = "You are SmartBook AI assistant. Answer the user gracefully.\n"
    if request.context_data:
        prompt += f"System Context Data (use this to answer questions accurately): {request.context_data}\n"
        
    for item in history:
        prompt += f"{item['role']}: {item['message']}\n"
        
    async def generate():
        print(f"DEBUG: Starting AI stream for session {request.session_id}")
        sys.stdout.flush()
        yield " " # Initial heartbeat to confirm connection
        try:
            print("DEBUG: Calling Gemini API...")
            sys.stdout.flush()
            model = genai.GenerativeModel("gemini-flash-latest")
            response = await model.generate_content_async(prompt, stream=True)
            print("DEBUG: Gemini API responded, starting iteration...")
            sys.stdout.flush()
            full_response = ""
            async for chunk in response:
                print(f"DEBUG: Chunk received: {type(chunk)}")
                if hasattr(chunk, 'text') and chunk.text:
                    text_part = chunk.text
                    print(f"DEBUG: Yielding text: {text_part[:20]}...")
                    full_response += text_part
                    yield text_part
            print("DEBUG: Stream finished successfully.")
                    
            # Store AI response after streaming finishes
            try:
                await chat_collection.insert_one({"session_id": request.session_id, "role": "ai", "message": full_response})
            except:
                pass
        except Exception as e:
            error_msg = str(e)
            print(f"DEBUG: AI Error - {error_msg}")
            sys.stdout.flush()
            if "429" in error_msg or "quota" in error_msg.lower():
                yield "❌ AI Quota Exceeded. Please wait a minute and try again, or check your Gemini API plan."
            elif "API_KEY" in error_msg or "credentials" in error_msg.lower() or not GOOGLE_API_KEY:
                yield "❌ I cannot answer because my GOOGLE_API_KEY is missing! Please check your .env file."
            else:
                yield f"❌ AI Error: {error_msg[:100]}..."
            
    return StreamingResponse(
        generate(), 
        media_type="text/event-stream",
        headers={
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )

class SummaryRequest(BaseModel):
    booking_id: int
    service_name: str
    staff_name: str
    start_time: str
    end_time: str

@app.post("/api/ai/summary")
async def generate_summary(req: SummaryRequest):
    prompt = f"Generate a personalized, plain-language appointment summary for the following booking:\n" \
             f"Service: {req.service_name}\n" \
             f"Staff: {req.staff_name}\n" \
             f"Time: {req.start_time} to {req.end_time}\n" \
             f"Include preparation notes relevant to the service type."
             
    try:
        model = genai.GenerativeModel("gemini-flash-latest")
        response = await model.generate_content_async(prompt)
        summary = response.text
    except Exception as e:
        print(f"DEBUG: Summary Error - {str(e)}")
        summary = "Summary generation failed."
        
    # Store the generated summary
    await db.appointment_summaries.insert_one({
        "booking_id": req.booking_id,
        "summary": summary
    })
    
    return {"booking_id": req.booking_id, "summary": summary}

@app.get("/api/ai/history/{session_id}")
async def get_history(session_id: str, user=Depends(verify_jwt)):
    cursor = chat_collection.find({"session_id": session_id}).sort("_id", 1)
    history = await cursor.to_list(length=50)
    for h in history:
        h["_id"] = str(h["_id"])
    return history

@app.get("/api/ai/summary/{booking_id}")
async def get_summary(booking_id: int):
    summary = await db.appointment_summaries.find_one({"booking_id": booking_id})
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")
    summary["_id"] = str(summary["_id"])
    return summary
