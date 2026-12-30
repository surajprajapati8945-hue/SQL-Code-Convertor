import os
import asyncio
import logging
from typing import List
from openai import AsyncAzureOpenAI
from dotenv import load_dotenv
import re
import chardet # type: ignore
from prompts.prompt import prompt as conversion_prompt
from prompts.prompt_sql_validation import prompt as validation_prompt

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("sql_chunker.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

load_dotenv()


def read_file_with_encoding_fallback(path: str) -> str:
    with open(path, "rb") as f:
        raw = f.read()
    detected = chardet.detect(raw)
    encoding = detected["encoding"] or "utf-8"
    try:
        return raw.decode(encoding)
    except Exception as e:
        logger.error("Failed to decode file %s with encoding %s: %s", path, encoding, str(e))
        raise

class SQLChunker:
    def __init__(self):
        try:
            api_key = os.getenv("OPENAI_API_KEY")
            endpoint = os.getenv("LLM_ENDPOINT")
            model_name = os.getenv("LLM_NAME")

            if not all([api_key, endpoint, model_name]):
                raise ValueError("Missing required environment variables.")

            self.client = AsyncAzureOpenAI(
                api_key=api_key,
                api_version="2024-02-15-preview",
                azure_endpoint=endpoint
            )
            self.model_name = model_name
            self.max_chunk_size = int(os.getenv("CHUNK_SIZE", 10000))

            self.batch_split_markers = ['GO']
            self.statement_keywords = [
                'SELECT', 'INSERT', 'UPDATE', 'DELETE',
                'CREATE', 'DROP', 'ALTER', 'TRUNCATE', 'MERGE',
                'WITH', 'BEGIN'
            ]

            self.total_chunks = 0

            logger.info("SQLChunker initialized.")
        except Exception as e:
            logger.error("Initialization failed: %s", str(e))
            raise

    async def split_sql_file(self, file_path: str) -> List[str]:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"SQL file not found: {file_path}")

        content = read_file_with_encoding_fallback(file_path)

        if not content.strip():
            raise ValueError("SQL file is empty.")

        try:
            logger.info("Splitting SQL file: %s", file_path)
            chunks = self._split_by_basic_rules(content)

            if not chunks or len(chunks) == 1:
                logger.info("Basic splitting failed or returned a single chunk. Using AI fallback.")
                chunks = await self.split_using_llm(content)

            self.total_chunks = len(chunks)
            logger.info("Total chunks created: %d", self.total_chunks)
            return [self._convert_to_databricks_sql(chunk) for chunk in chunks]

        except Exception as e:
            logger.error("Split failed: %s", str(e))
            raise

    def _split_by_basic_rules(self, content: str) -> List[str]:
        pattern = re.compile(r"(?<=[;\n])\s*(?=(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE|MERGE|WITH|BEGIN|SELECT)\s)", re.IGNORECASE)
        statements = [stmt.strip() for stmt in pattern.split(content) if stmt.strip()]

        chunks = []
        buffer = []
        buffer_size = 0

        for stmt in statements:
            stmt_lines = stmt.splitlines()
            stmt_size = sum(len(line) + 1 for line in stmt_lines)

            if buffer_size + stmt_size > self.max_chunk_size:
                chunks.append("\n".join(buffer).strip())
                buffer = [stmt]
                buffer_size = stmt_size
            else:
                buffer.append(stmt)
                buffer_size += stmt_size

        if buffer:
            chunks.append("\n".join(buffer).strip())

        return chunks

    async def split_using_llm(self, content: str) -> List[str]:
        llm_prompt = (
            "Split the following SQL script into individual executable SQL statements. "
            "Each statement should be complete and standalone. Separate them using <<<END>>>. "
            "Do NOT include any explanation, comment, or markdown."
            "If consecutive duplicate queries appear remove it.\n\n"
            f"{content}"
        )

        try:
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a SQL assistant."},
                    {"role": "user", "content": llm_prompt}
                ]
            )
            output = response.choices[0].message.content
            return [stmt.strip() for stmt in output.split("<<<END>>>") if stmt.strip()]
        except Exception as e:
            logger.error("AI split failed: %s", str(e))
            raise

    def _convert_to_databricks_sql(self, chunk: str) -> str:
        return f"# MAGIC %sql\n# MAGIC {chunk.replace('\n', '\n# MAGIC ')}"

    async def process_chunk(self, chunk: str) -> dict:
        global conversion_progress
        try:
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": conversion_prompt},
                    {"role": "user", "content": chunk}
                ]
            )
            result = response.choices[0].message.content.strip()
            return {
                "status": "success",
                "result": result,
                "raw_content": chunk
            }
        except Exception as e:
            logger.error("Error processing chunk: %s", str(e))
            return {
                "status": "error",
                "error": str(e),
                "raw_content": chunk
            }

    async def sql_validation(self, chunk: str) -> dict:
        try:
            logger.debug("For SQL validation, sending SQL code to LLM:\n%s", chunk)
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": validation_prompt},
                    {"role": "user", "content": chunk}
                ]
            )
            result = response.choices[0].message.content.strip()
            logger.debug("LLM validation result: %s", result)

            if result.startswith("Correct"):
                return {
                    "status": "success",
                    "result": result,
                    "raw_content": chunk
                }
            else:
                return {
                    "status": "failure",
                    "result": result,
                    "raw_content": chunk
                }

        except Exception as e:
            logger.error("Validation error: %s", str(e))
            raise
