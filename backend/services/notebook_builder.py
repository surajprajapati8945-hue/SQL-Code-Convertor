import os
import uuid
from datetime import datetime
from fastapi import UploadFile, File, Form
from fastapi import HTTPException
import asyncio
import logging
import nbformat
from . import sql_chunker
from .notebook_converter import NoteBook_convertor

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[logging.FileHandler("app.log"), logging.StreamHandler()]
)
logger = logging.getLogger(__name__)

# Trying to check SQLChunker class perfectly linked or not.
try:
    chunker = sql_chunker.SQLChunker()
except Exception as e:
    logger.critical("Failed to initialize SQLChunker: %s", str(e))
    raise SystemExit("Application cannot start due to SQLChunker initialization failure")

input_file_formats = ['txt', 'sql', 'ipynb', 'py']

async def handle_conversion(file: UploadFile = File(...), format: str = Form("ipynb"), input_code: str = Form(None)):

    # filename = file.filename
    # extension = filename.split('.')[-1].lower()
    # if extension not in input_file_formats:
    #     raise HTTPException(
    #         status_code=422,
    #         detail=f"Failed to convert file: Unsupported file type '{extension}'. Supported formats are: {', '.join(input_file_formats)}."
    #     )
    
    file_id = str(uuid.uuid4())
    timestamp = datetime.now().strftime("%H_%M_%S")
    output_dir = os.path.join(os.path.dirname(__file__), "..", "output_file")
    os.makedirs(output_dir, exist_ok=True)
    file_name = os.path.join(output_dir, f"converted_{timestamp}.{format}")
    local_file_path = f"temp_{file_id}.sql"

    try:
        logger.info(f"Received conversion request. Format: {format}, File: {file.filename if file else None}, Direct Code: {bool(input_code)}")

        if file:
            content = await file.read()
            print("check point 1")
            if file.filename.endswith(".ipynb"):
                extracted_sql = extract_sql_from_ipynb_raw(content)
                if not extracted_sql:
                    raise HTTPException(status_code=400, detail="No valid %sql content found in notebook.")
                with open(local_file_path, "w", encoding="utf-8") as f:
                    f.write(extracted_sql)
            else:
                print("check point 2")
                try:
                    decoded_content = content.decode("utf-8")
                except UnicodeDecodeError:
                    try:
                        decoded_content = content.decode("utf-16")
                    except UnicodeDecodeError:
                        try:
                            decoded_content = content.decode("latin-1")  # Safe fallback
                        except UnicodeDecodeError:
                            raise HTTPException(status_code=400, detail="Unsupported file encoding. Please upload a UTF-8 or UTF-16 encoded file.")

                with open(local_file_path, "w", encoding="utf-8") as f:
                    f.write(decoded_content)

            print("check point 3")
        elif input_code:
            with open(local_file_path, "w", encoding="utf-8") as f:
                f.write(input_code)
        else:
            raise HTTPException(status_code=400, detail="No SQL input provided (either file or direct code).")

        logger.info("SQL content ready for processing from: %s", local_file_path)

        chunks = await chunker.split_sql_file(local_file_path)
        tasks = [chunker.process_chunk(chunk) for chunk in chunks]
        raw_results = await asyncio.gather(*tasks, return_exceptions=True)

        with open(local_file_path, "r", encoding="utf-8") as f:
            lines = f.readlines()

        # if len(lines) < 300:
        #     sql_text = "".join(lines).strip()
        #     validation_result = await chunker.sql_validation(sql_text)
        #     if validation_result["status"] != "success":
        #         raise HTTPException(
        #             status_code=422,
        #             detail=f"SQL validation failed: {validation_result['result']}"
        #         )
        #     else:
        #         logger.info("SQL validation successful.")
        # else:
        #     logger.info("Skipping SQL validation due to length >= 300 lines.")

        results = await process_results(raw_results, chunks, file_name, format)

        if format.lower() == "ipynb":
            return NoteBook_convertor.handle_ipynb_format(file, results, chunks, file_name)
        elif format.lower() == "py":
            return NoteBook_convertor.handle_py_format(results, file_name)
        elif format.lower() == "sql":
            return NoteBook_convertor.handle_sql_format(results, file_name)
        elif format.lower() == "dbc":
            return NoteBook_convertor.handle_dbc_format(results, file_name, file_id, timestamp)
        else:
            logger.error("Unsupported format requested: %s", format)
            raise HTTPException(status_code=400, detail="Unsupported format. Use: ipynb, py")
        
    except Exception as e:
        logger.error(f"Error during conversion: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to convert: {e}")
    finally:
        if os.path.exists(local_file_path):
            os.remove(local_file_path)
            logger.info(f"Deleted temporary file: {local_file_path}")
        if os.path.exists(file_name):
            logger.info(f"Generated file ready for download: {file_name}")

async def process_results(raw_results, chunks, file_name, format):
    results = []
    for i, result in enumerate(raw_results):
        if isinstance(result, Exception):
            logger.error("Error processing chunk %d: %s", i, str(result))
            results.append({
                "chunk_id": i,
                "content": {"status": "error", "error": str(result), "raw_content": chunks[i] if i < len(chunks) else ""}
            })
        else:
            raw_content = result.get("raw_content", "").strip()
            results.append({
                "chunk_id": i,
                "content": {
                    "status": result["status"],
                    "result": result.get("result", ""),
                    "raw_content": raw_content
                }
            })
    return results

def extract_sql_from_ipynb_raw(file_bytes: bytes) -> str:
        """
        Extracts SQL code from %sql cells in a Jupyter notebook.
        Returns combined SQL as plain text.
        """
        try:
            nb = nbformat.reads(file_bytes.decode("utf-8"), as_version=4)
            sql_lines = []

            for cell in nb.cells:
                if cell.cell_type == "code" and cell.source.strip().startswith("%sql"):
                    lines = cell.source.strip().splitlines()
                    sql_code = "\n".join(
                        line.replace("%sql", "").strip() for line in lines if line.strip()
                    )
                    sql_lines.append(sql_code)

            return "\n\n".join(sql_lines).strip()
        except Exception as e:
            logger.warning("Failed to extract SQL from ipynb: %s", str(e))
            return "Can not able to convert into ipynb format."
