from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import generate

app = FastAPI()

# ✅ CORS Configuration (VERY IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development (allow all)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Routes
app.include_router(generate.router, prefix="/generate")


# Optional: Health check (good practice)
@app.get("/")
def root():
    return {"message": "Adaptive AI Engine Backend Running"}