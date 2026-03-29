from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth 
from app.db.database import engine, Base
from app.models import user # Ensure models are loaded
from app.routers import freelancer_profile
# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FrameHire API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change later to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(freelancer_profile.router)
@app.get("/")
def root():
    return {"message": "FrameHire backend running"}