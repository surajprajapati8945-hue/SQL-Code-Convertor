import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from services import notebook_builder
from routers import sql_converter
import os

# Used for showcase the message
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[logging.FileHandler("app.log"), logging.StreamHandler()]
)
logger = logging.getLogger(__name__)

app = FastAPI(openapi_url="/sqlmigrater-api/api/openapi.json", docs_url="/sqlmigrater-api/api/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# routers call
app.include_router(sql_converter.router, prefix=os.getenv("NEXT_PUBLIC_API_BASE_URL", "/api"))