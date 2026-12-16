import { useRef, useState } from "react";
import {
  FaCloudUploadAlt,
  FaExclamationCircle,
  FaFileCsv,
  FaInfoCircle,
} from "react-icons/fa";
import { Badge, Button, Card } from "../ui";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT_REGEX = /\.(csv|xlsx)$/i;

/**
 * Employee dataset upload dropzone with client pre-validation, progress bar,
 * explicit schema instructions, and structured server validation error reporting.
 */
function AttritionUploadPanel({
  onUpload,
  uploading = false,
  uploadProgress = 0,
  uploadError = null,
  onClearError,
}) {
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [clientError, setClientError] = useState("");

  const handleFilePicked = (file) => {
    setClientError("");
    if (onClearError) onClearError();

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (/\.xls$/i.test(file.name)) {
      setSelectedFile(null);
      setClientError(
        "Legacy .xls files are not supported. Please save as .xlsx or .csv and upload again."
      );
      return;
    }

    if (!ALLOWED_EXT_REGEX.test(file.name)) {
      setSelectedFile(null);
      setClientError(
        "Unsupported file type. Only .csv and .xlsx files are accepted."
      );
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      setClientError("Selected file is empty.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setSelectedFile(null);
      setClientError("File exceeds the 5 MB maximum upload size limit.");
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    handleFilePicked(file);
  };

  const handleSubmitUpload = async () => {
    if (!selectedFile || uploading) return;
    const succeeded = await onUpload(selectedFile);
    if (succeeded) {
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const displayError = clientError || uploadError?.message;
  const serverDetails = uploadError?.errors || [];

  return (
    <Card
      title="Upload Employee Dataset"
      description="Upload a standalone HR employee dataset (.csv or .xlsx) for descriptive attrition analysis."
      headerAction={
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="neutral">CSV / XLSX</Badge>
          <Badge variant="neutral">Max 5 MB</Badge>
          <Badge variant="neutral">Max 10,000 Rows</Badge>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Required & Supported Column Guidance */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="flex items-start gap-2.5">
            <FaInfoCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            <div className="space-y-1">
              <p>
                <span className="font-semibold text-[var(--text-primary)]">
                  Required Columns:
                </span>{" "}
                <code className="font-mono font-semibold text-[var(--text-primary)]">
                  Attrition
                </code>{" "}
                (strictly <code className="font-mono">Yes</code> or{" "}
                <code className="font-mono">No</code>) and{" "}
                <code className="font-mono font-semibold text-[var(--text-primary)]">
                  Department
                </code>
                .
              </p>
              <p>
                <span className="font-semibold text-[var(--text-primary)]">
                  Supported Optional Columns:
                </span>{" "}
                EmployeeID / EmployeeNumber, JobRole, Age, YearsAtCompany,
                JobSatisfaction (1–5), WorkLifeBalance (1–5), MonthlyIncome,
                OverTime. Files with ambiguous headers or invalid values are
                rejected without modifying data.
              </p>
            </div>
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
            isDragging
              ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <FaCloudUploadAlt size={22} />
          </div>

          <p className="text-sm font-medium text-[var(--text-primary)]">
            Drag &amp; drop a CSV or XLSX file here, or browse from your device
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Uploaded datasets are private to your Mentor account and never mixed
            with internship records.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            aria-label="Choose employee dataset file"
            onChange={(e) => handleFilePicked(e.target.files?.[0])}
            className="sr-only"
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="outline"
              size="small"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              Choose File
            </Button>

            {selectedFile && (
              <Button
                variant="primary"
                size="small"
                onClick={handleSubmitUpload}
                loading={uploading}
              >
                {uploading ? "Uploading & Validating..." : "Upload & Analyze"}
              </Button>
            )}
          </div>

          {selectedFile && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)]">
              <FaFileCsv className="text-[var(--brand-primary)]" />
              <span className="font-medium">{selectedFile.name}</span>
              <span className="tabular-nums text-[var(--text-muted)]">
                ({(selectedFile.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          )}
        </div>

        {/* Upload Progress Bar */}
        {uploading && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Uploading and validating dataset...</span>
              <span className="tabular-nums font-medium">{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Validation / Upload Errors */}
        {displayError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-[var(--status-danger-soft)] p-4 text-sm text-[var(--status-danger)]"
          >
            <div className="flex items-start gap-2.5">
              <FaExclamationCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{displayError}</p>
                {serverDetails.length > 0 && (
                  <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-y-auto pl-4 text-xs">
                    {serverDetails.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export default AttritionUploadPanel;
