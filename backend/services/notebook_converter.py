import os
import nbformat
from nbformat.v4 import new_notebook, new_code_cell, new_markdown_cell
import shutil
import json
import re
from fastapi.responses import FileResponse
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[logging.FileHandler("app.log"), logging.StreamHandler()]
)
logger = logging.getLogger(__name__)


class NoteBook_convertor:

    def extract_sql_from_ipynb_raw(file_bytes: bytes) -> str:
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

    def handle_ipynb_format(file, results, chunks, file_name):
        nb = new_notebook()

        header = (
            f"# SQL Analysis Report for {file.filename}\nTotal Chunks: {len(chunks)}"
            if file and file.filename
            else f"# SQL Analysis Report (Direct Input)\nTotal Chunks: {len(chunks)}"
        )
        nb.cells.append(new_markdown_cell(header))

        for item in results:
            content = item["content"]
            status = content.get("status")
            if status != "success":
                nb.cells.append(new_markdown_cell(
                    f"**Chunk {item['chunk_id']} failed to convert**\n\n"
                    f"```\n{content.get('error', 'Unknown error')}\n```"
                ))
                continue

            result_sql = content.get("result", "")
            code, summary = result_sql.split("Summary:", 1) if "Summary:" in result_sql else (result_sql, "")
            code = re.sub(r'(--.*?$)|(/\*.*?\*/)', '', code, flags=re.MULTILINE | re.DOTALL).strip()

            individual_queries = re.split(r';\s*\n', code)
            for query in individual_queries:
                query = query.strip()
                if query:
                    if not query.endswith(";") and len(query) > 2:
                        query = query.rstrip()
                        query += ";"
                    nb.cells.append(new_code_cell(f"%sql\n{query}"))

            if summary.strip():
                nb.cells.append(new_markdown_cell(f"**Summary:** {summary.strip()}"))

        with open(file_name, "w", encoding='utf-8') as f:
            nbformat.write(nb, f)

        # Merge SQL cells if needed
        try:
            with open(file_name, "rb") as f:
                nb_data = nbformat.reads(f.read().decode("utf-8"), as_version=4)

            merged_chunks, temp = [], []
            for cell in nb_data.cells:
                if cell.cell_type == "code" and cell.source.strip().startswith("%sql"):
                    sql = cell.source.strip().replace("%sql", "").strip()
                    if sql:
                        temp.append(sql)
                    if len(temp) == 6:
                        merged_chunks.append("\n\n".join(temp))
                        temp = []
            if temp:
                merged_chunks.append("\n\n".join(temp))

            if merged_chunks:
                merged_nb = new_notebook()
                merged_nb.cells.append(new_markdown_cell("# Merged SQL Notebook"))
                for chunk in merged_chunks:
                    merged_nb.cells.append(new_code_cell(f"%sql\n{chunk}"))

                merged_file = file_name.replace(".ipynb", "_merged.ipynb")
                with open(merged_file, "w", encoding='utf-8') as f:
                    nbformat.write(merged_nb, f)
                return FileResponse(merged_file, filename=merged_file, media_type="application/x-ipynb+json")
        except Exception as e:
            logger.warning("Failed to create merged notebook: %s", str(e))

        return FileResponse(file_name, filename=file_name, media_type="application/x-ipynb+json")

    def handle_py_format(results, file_name):
        py_content = ""
        for item in results:
            content = item["content"]
            if content.get("status") != "success":
                continue
            result_sql = content.get("result", "")
            code, _ = result_sql.split("Summary:", 1) if "Summary:" in result_sql else (result_sql, "")
            clean_sql = re.sub(r'(--.*?$)|(/\*.*?\*/)', '', code, flags=re.MULTILINE | re.DOTALL).strip()
            if clean_sql:
                py_content += clean_sql + "\n\n"
        with open(file_name, "w") as f:
            f.write(py_content if py_content else "# No convertible SQL content found")
        return FileResponse(file_name, filename=file_name, media_type="text/x-python")

    def handle_sql_format(results, file_name):
        sql_content = ""
        for item in results:
            content = item["content"]
            if content.get("status") != "success":
                continue
            result_sql = content.get("result", "")
            code, _ = result_sql.split("Summary:", 1) if "Summary:" in result_sql else (result_sql, "")
            clean_sql = re.sub(r'(--.*?$)|(/\*.*?\*/)', '', code, flags=re.MULTILINE | re.DOTALL).strip()
            if clean_sql:
                clean_sql = clean_sql.rstrip()
                if not clean_sql.endswith(';') and len(clean_sql) > 2:
                    clean_sql += ';'
                sql_content += clean_sql + "\n"
        with open(file_name, "w", encoding='utf-8') as f:
            f.write(sql_content if sql_content else "-- No convertible SQL content found")
        return FileResponse(file_name, filename=file_name, media_type="text/sql")

    def handle_dbc_format(results, file_name, file_id, timestamp):
        output_dir = os.path.join(os.path.dirname(__file__), "..", "output_file")
        os.makedirs(output_dir, exist_ok=True)

        dbc_dir = os.path.join(output_dir, f"dbc_{file_id}_{timestamp}")
        os.makedirs(dbc_dir, exist_ok=True)

        for item in results:
            if item["content"].get("status") != "success":
                continue

            chunk_id = item["chunk_id"]
            code = item["content"].get("result", "").strip()
            if not code:
                continue

            dbc_json = {
                "cells": [{
                    "cell_type": "code",
                    "source": code.splitlines(),
                    "metadata": {},
                    "outputs": [],
                    "execution_count": None
                }],
                "metadata": {
                    "language": "sql",
                    "databricks": {
                        "notebook_type": "notebook",
                        "language": "sql"
                    }
                },
                "nbformat": 4,
                "nbformat_minor": 0
            }

            chunk_file = os.path.join(dbc_dir, f"chunk_{chunk_id}.ipynb")
            with open(chunk_file, "w") as f:
                json.dump(dbc_json, f, indent=2)

        dbc_zip = shutil.make_archive(os.path.join(output_dir, file_name.replace(".dbc", "")), 'zip', dbc_dir)
        shutil.rmtree(dbc_dir)

        return FileResponse(dbc_zip, filename=file_name, media_type="application/octet-stream")
