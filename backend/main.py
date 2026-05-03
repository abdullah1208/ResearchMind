from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
import models
from database import engine, get_db

# Assuming agents.py is in the same directory and has these functions exposed
from agents import build_search_agent, build_reader_agent, writer_chain, critic_chain

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ResearchMind API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Schemas ---
class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class ResearchRequest(BaseModel):
    topic: str
    user_id: Optional[int] = None

class ResearchResponse(BaseModel):
    search_results: str
    scraped_content: str
    report: str
    critic_feedback: str

# --- Endpoints ---
@app.post("/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    # Note: Using plaintext password for demonstration only!
    new_user = models.User(username=user.username, password=user.password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully", "user_id": new_user.id}

@app.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username, models.User.password == user.password).first()
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return {"message": "Login successful", "user_id": db_user.id, "username": db_user.username}

@app.post("/api/research", response_model=ResearchResponse)
def run_research(request: ResearchRequest, db: Session = Depends(get_db)):
    topic = request.topic
    
    if not topic.strip():
        raise HTTPException(status_code=400, detail="Topic cannot be empty")
        
    try:
        def extract_text(content):
            if isinstance(content, str):
                return content
            elif isinstance(content, list):
                return " ".join(item.get("text", "") for item in content if isinstance(item, dict) and "text" in item)
            return str(content)

        # Step 1: Search
        search_agent = build_search_agent()
        sr = search_agent.invoke({
            "messages": [("user", f"Find recent, reliable and detailed information about: {topic}")]
        })
        search_results = extract_text(sr["messages"][-1].content)
        
        # Step 2: Reader
        reader_agent = build_reader_agent()
        rr = reader_agent.invoke({
            "messages": [("user",
                f"Based on the following search results about '{topic}', "
                f"pick the most relevant URL and scrape it for deeper content.\n\n"
                f"Search Results:\n{search_results[:800]}"
            )]
        })
        scraped_content = extract_text(rr["messages"][-1].content)
        
        # Step 3: Writer
        research_combined = (
            f"SEARCH RESULTS:\n{search_results}\n\n"
            f"DETAILED SCRAPED CONTENT:\n{scraped_content}"
        )
        report = writer_chain.invoke({
            "topic": topic,
            "research": research_combined
        })
        
        # Step 4: Critic
        critic_feedback = critic_chain.invoke({
            "report": report
        })
        
        # Save to DB if user_id is provided
        if request.user_id:
            new_research = models.Research(
                topic=topic,
                report=report,
                critic_feedback=critic_feedback,
                owner_id=request.user_id
            )
            db.add(new_research)
            db.commit()
            
        return ResearchResponse(
            search_results=search_results,
            scraped_content=scraped_content,
            report=report,
            critic_feedback=critic_feedback
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history/{user_id}")
def get_history(user_id: int, db: Session = Depends(get_db)):
    history = db.query(models.Research).filter(models.Research.owner_id == user_id).order_by(models.Research.id.desc()).all()
    return history
