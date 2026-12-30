# SQL Migrater

This repository contains a FastAPI-based application that converts SQL scripts into Databricks-compatible notebooks (`.ipynb`), Python scripts (`.py`), and other formats. The tool processes large SQL files, splits them into manageable chunks, converts them to Databricks SQL syntax, and generates analysis summaries using an Azure OpenAI model.

---

## Table of Contents

* [Features](#features)
* [Prerequisites](#prerequisites)
* [Installation](#installation)
* [Usage](#usage)
* [API Endpoints](#api-endpoints)
* [Project Structure](#project-structure)
* [Configuration](#configuration)
* [Development History](#development-history)

---

## Features

* Converts SQL files to Databricks-compatible `.ipynb`, `.py`, etc. formats.
* Splits large SQL scripts into chunks for processing.
* Uses Azure OpenAI to generate summaries of SQL operations.
* Supports file uploads via a RESTful API.
* Includes a health check endpoint for monitoring.
* Handles multi-line SQL statements and preserves statement integrity.
* Auto-cleaning of unsupported SQL Server features for compatibility.
* Parallel processing of chunks using `asyncio` to reduce latency.
* Clean, structured output with SQL and markdown separation.

---

## Prerequisites

* Python 3.8 or higher
* Git (for version control)
* Azure OpenAI account (API key, endpoint, and model name)
* Node.js (for frontend, optional)
* Required Python packages (in `requirements.txt`)

---

## Installation

### 🔧 Backend Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/sql-to-databricks-converter.git
   cd sql-to-databricks-converter
   ```

2. Create and activate a virtual environment:

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install Python dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables in a `.env` file:

   ```
   OPENAI_API_KEY=your-api-key
   LLM_ENDPOINT=your-azure-endpoint
   LLM_NAME=your-model-name
   CHUNK_SIZE=10000  # Optional, defaults to 10000
   ```

5. Run the FastAPI backend:

   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```

### 🌐 Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install frontend dependencies:

   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file for frontend API config:

   ```
   VITE_API_BASE_URL=http://localhost:8000
   ```

4. Run the development server:

   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open the frontend in your browser:

   ```
   http://localhost:3000
   ```

---

## Usage

1. Open your browser to http://localhost:3000 to use the frontend interface.
2. Upload a `.sql` file.
3. Select output format (`ipynb` or `py` or `sql`) and submit.
4. Copy or Download the converted notebook/script.

---

## API Endpoints

### POST `/convert-sql-to-notebook`

* **Description**: Upload a SQL file and get a converted notebook/script.
* **Request**:

  * `file`: SQL file (`multipart/form-data`)
  * `format`: `ipynb` or `py` (default: `ipynb`)
* **Response**:

  * Converted file in specified format
* **Status Codes**: 200, 400, 500

### GET `/health`

* **Description**: Health check endpoint.
* **Response**: `{ "status": "healthy" }`
* **Status Code**: 200

---

## Project Structure

```
sql-to-databricks-converter/
├── main.py
├── requirements.txt
├── .env
├── app.log
├── sql_chunker.log
├── new_sql_chunker/
│   ├── prompts/
│   │   ├── prompt.py
│   │   └── prompt_sql_validation.py
│   ├── routers/
│   │   └── sql_converter.py
│   ├── services/
│   │   ├── notebook_builder.py
│   │   ├── notebook_converter.py
│   │   └── sql_chunker.py
│   ├── output/
│   └── main.py
├── frontend/
│   ├── public/
│   │   ├── next.svg
│   │   ├── spark_icon.svg
│   │   ├── sql_icon.svg
│   │   ├── upload.png
│   │   └── vercel.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Editor.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Main.tsx
│   │   │   ├── NotebookRenderer.tsx
│   │   │   └── Output.tsx
│   │   ├── context/
│   │   │   └── LanguageContext.tsx
│   │   ├── pages/
│   │   │   ├── _app.tsx
│   │   │   ├── about.tsx
│   │   │   └── index.tsx
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   └── Main.module.css
│   ├── next.config.js
│   ├── tsconfig.json
│   ├── package.json
│   ├── package-lock.json
│   └── .eslintrc.json
```

---

## Configuration

* Environment variables stored in `.env`
* Update `CHUNK_SIZE` to control chunking behavior
* Ensure Azure OpenAI credentials are accurate

---

## Development History

### Phase 1: Project Initialization

* Set up FastAPI app and RESTful routing
* Added CORS middleware and Swagger UI

### Phase 2: SQL Chunking Engine

* Created SQLChunker to split scripts by `GO` or `;`
* Enabled size-based chunking via `CHUNK_SIZE`

### Phase 3: SQL to Databricks Conversion

* Converted SQL Server syntax (e.g., `USE`, `IDENTITY`, `GO`)
* Translated data types (`NVARCHAR`, `DATETIME`, etc.)
* Removed unsupported features (e.g., `PROCEDURE`)

### Phase 4: OpenAI Integration

* Connected to Azure OpenAI using `AsyncAzureOpenAI`
* Generated summaries for each chunk
* Used `asyncio.gather()` for concurrent chunk processing

### Phase 5: Output File Generation

* Created `.ipynb` notebooks with `%sql` cells + markdown
* Supported `.py` scripts stripped of non-SQL wrappers
* Used regex cleanup to remove comments and wrappers

### Phase 6: Robustness & Optimization

* Detected delimiters dynamically
* Added structured logging (`app.log`, `sql_chunker.log`)
* Handled SQL edge cases like `SET`, multi-line queries

### Phase 7: Frontend Development

* Built a Next.js + TypeScript frontend
* Implemented file uploader, format selector, result viewer
* Integrated API services with backend endpoints

### Phase 8: Documentation

* Wrote this `README.md` to help with onboarding
* Added detailed backend + frontend documentation

---
