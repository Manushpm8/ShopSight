"""
ShopSight Backend - FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import search, analytics, insights, agent
from services.data_processor import data_processor

app = FastAPI(
    title="ShopSight API",
    description="E-commerce analytics with LLM-powered insights",
    version="1.0.0"
)

# CORS middleware for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event - load data from S3
@app.on_event("startup")
async def startup_event():
    """Load data when the application starts"""
    print("🚀 Starting ShopSight API...")
    data_processor.load_data()
    print("✅ API ready!\n")

# Include routers
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])
app.include_router(insights.router, prefix="/api/insights", tags=["insights"])
app.include_router(agent.router, prefix="/api", tags=["agent"])

@app.get("/")
async def root():
    return {
        "message": "ShopSight API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}

