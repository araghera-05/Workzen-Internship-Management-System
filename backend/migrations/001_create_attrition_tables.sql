-- Migration: Create isolated Employee Attrition Intelligence tables
-- Keeps all existing Workzen internship tables completely separate.

CREATE TABLE IF NOT EXISTS attrition_datasets (
  id SERIAL PRIMARY KEY,
  uploaded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(10) NOT NULL CHECK (file_type IN ('csv', 'xlsx')),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  total_rows INTEGER NOT NULL CHECK (total_rows > 0 AND total_rows <= 10000),
  original_columns JSONB NOT NULL,
  column_mapping JSONB NOT NULL,
  column_missing_counts JSONB NOT NULL,
  duplicate_summary JSONB NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attrition_records (
  id SERIAL PRIMARY KEY,
  dataset_id INTEGER NOT NULL REFERENCES attrition_datasets(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL CHECK (row_number > 0),
  employee_ref VARCHAR(100),
  department VARCHAR(150) NOT NULL,
  job_role VARCHAR(150),
  attrition VARCHAR(10) NOT NULL CHECK (attrition IN ('Yes', 'No')),
  age INTEGER,
  years_at_company NUMERIC(6,2),
  job_satisfaction INTEGER,
  work_life_balance INTEGER,
  monthly_income NUMERIC(12,2),
  over_time VARCHAR(10),
  raw_record JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_attrition_datasets_uploaded_by
  ON attrition_datasets(uploaded_by, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_attrition_records_dataset_id
  ON attrition_records(dataset_id);

CREATE INDEX IF NOT EXISTS idx_attrition_records_dept
  ON attrition_records(dataset_id, department);

CREATE INDEX IF NOT EXISTS idx_attrition_records_attrition
  ON attrition_records(dataset_id, attrition);
