from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import logging
from services import notebook_builder  # Ensure relative import if needed

router = APIRouter()
logger = logging.getLogger("sql_chunker")

# This endpoint take the two argument - 1. File (which we upload)   2. format (in which output format comes out)
@router.post("/convert-sql-to-notebook")
async def convert_sql_to_notebook(file: UploadFile = File(None), format: str = Form("ipynb"), input_code: str = Form(None)):
    print(format, file)
    try:
        # logger.info(f"Received file: {file}, format: {format}")
        result = await notebook_builder.handle_conversion(file, format, input_code)
        return result
    except Exception as e:
        logger.info(f"Exeception received file: {file}, format: {format}")
        logger.error("Error during conversion: %s", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to convert file: {str(e)}")

# Use to check the health
@router.get("/convert-sql-to-notebook")
async def health_check():
    logger.info("Health check requested")
    return {"status": "healthy"}
