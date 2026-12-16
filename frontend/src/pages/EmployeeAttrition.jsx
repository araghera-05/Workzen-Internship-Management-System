import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FaChartLine,
  FaExclamationTriangle,
  FaPercentage,
  FaSyncAlt,
  FaTrash,
  FaUserCheck,
  FaUserMinus,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatCard,
} from "../components/ui";
import AttritionUploadPanel from "../components/attrition/AttritionUploadPanel";
import AttritionQualityPanel from "../components/attrition/AttritionQualityPanel";
import AttritionChartsSection from "../components/attrition/AttritionChartsSection";
import AttritionPreviewTable from "../components/attrition/AttritionPreviewTable";
import {
  deleteAttritionDataset,
  getAttritionDatasetAnalytics,
  getAttritionDatasets,
  uploadAttritionDataset,
} from "../services/authService";

function EmployeeAttrition() {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState("");
  const [analytics, setAnalytics] = useState(null);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [listError, setListError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  const [deletingDataset, setDeletingDataset] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Load Mentor's saved datasets
  useEffect(() => {
    let isCancelled = false;

    getAttritionDatasets()
      .then((rows) => {
        if (isCancelled) return;
        const list = Array.isArray(rows) ? rows : [];
        setDatasets(list);
        setListError("");
        setSelectedDatasetId((prev) => {
          if (prev && list.some((d) => String(d.id) === String(prev))) {
            return prev;
          }
          return list.length > 0 ? String(list[0].id) : "";
        });
      })
      .catch((err) => {
        if (isCancelled) return;
        setListError(
          err?.response?.data?.message ||
            "Failed to load uploaded employee datasets."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setLoadingList(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  // Load descriptive analytics for selected dataset
  useEffect(() => {
    if (!selectedDatasetId) {
      return;
    }

    let isCancelled = false;

    getAttritionDatasetAnalytics(selectedDatasetId)
      .then((data) => {
        if (isCancelled) return;
        setAnalytics(data);
        setAnalyticsError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setAnalyticsError(
          err?.response?.data?.message ||
            "Failed to load attrition analytics for this dataset."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setLoadingAnalytics(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedDatasetId, reloadKey]);

  const handleUpload = async (file) => {
    setUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      const result = await uploadAttritionDataset(file, setUploadProgress);
      toast.success(result?.message || "Dataset uploaded and validated");

      const newId = result?.dataset?.id ? String(result.dataset.id) : "";
      if (newId) {
        setLoadingAnalytics(true);
        setSelectedDatasetId(newId);
      }
      setReloadKey((prev) => prev + 1);
      return true;
    } catch (err) {
      const payload = err?.response?.data;
      setUploadError({
        message: payload?.message || "Dataset upload failed.",
        errors: Array.isArray(payload?.errors) ? payload.errors : [],
      });
      toast.error(payload?.message || "Dataset upload failed");
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleSelectDataset = (event) => {
    const nextId = event.target.value;
    setSelectedDatasetId(nextId);
    setAnalyticsError("");
    if (nextId) {
      setLoadingAnalytics(true);
    } else {
      setAnalytics(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDataset) return;
    setIsDeleting(true);
    try {
      await deleteAttritionDataset(deletingDataset.id);
      toast.success("Dataset deleted");

      const deletedId = String(deletingDataset.id);
      setDeletingDataset(null);

      if (String(selectedDatasetId) === deletedId) {
        setSelectedDatasetId("");
        setAnalytics(null);
      }
      setLoadingList(true);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete dataset");
    } finally {
      setIsDeleting(false);
    }
  };

  const activeDatasetMeta = datasets.find(
    (d) => String(d.id) === String(selectedDatasetId)
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Employee Attrition Intelligence"
          description="Upload standalone HR employee CSV/XLSX datasets for strict validation and descriptive attrition insights."
          actions={
            <Badge variant="violet" size="medium" dot>
              Mentor Intelligence
            </Badge>
          }
        />

        {/* Upload Dropzone & Validation Rules */}
        <AttritionUploadPanel
          onUpload={handleUpload}
          uploading={uploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
          onClearError={() => setUploadError(null)}
        />

        {/* Dataset Selector Bar */}
        {loadingList ? (
          <div className="h-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse" />
        ) : listError ? (
          <Card className="py-8 text-center">
            <p className="text-sm font-medium text-[var(--status-danger)]">
              {listError}
            </p>
            <div className="mt-3">
              <Button
                variant="primary"
                size="small"
                onClick={() => {
                  setLoadingList(true);
                  setReloadKey((prev) => prev + 1);
                }}
              >
                <FaSyncAlt size={12} />
                <span>Retry</span>
              </Button>
            </div>
          </Card>
        ) : datasets.length === 0 ? (
          <EmptyState
            icon={<FaUserShield size={20} />}
            title="No employee datasets uploaded yet"
            description="Upload a valid CSV or XLSX employee dataset above to inspect data quality and descriptive attrition charts."
          />
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="attrition-dataset-select"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Active Uploaded Dataset ({datasets.length} saved)
              </label>
              <select
                id="attrition-dataset-select"
                value={selectedDatasetId}
                onChange={handleSelectDataset}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
              >
                {datasets.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.file_name} — {ds.total_rows} rows (
                    {new Date(ds.created_at).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>

            {activeDatasetMeta && (
              <div className="flex shrink-0 items-end sm:pt-5">
                <Button
                  variant="danger"
                  size="medium"
                  onClick={() => setDeletingDataset(activeDatasetMeta)}
                >
                  <FaTrash size={12} />
                  <span>Delete Dataset</span>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Analytics Section */}
        {loadingAnalytics ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((k) => (
                <div
                  key={k}
                  className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                />
              ))}
            </div>
            <div className="h-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
          </div>
        ) : analyticsError ? (
          <Card className="py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                <FaExclamationTriangle size={18} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {analyticsError}
              </p>
              <div className="mt-4">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => {
                    setLoadingAnalytics(true);
                    setReloadKey((prev) => prev + 1);
                  }}
                >
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          analytics && (
            <>
              {/* Overview KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Employees"
                  value={analytics.overview.totalEmployees}
                  icon={<FaUsers size={18} />}
                  accent="brand"
                />
                <StatCard
                  title="Employees Left"
                  value={analytics.overview.employeesLeft}
                  icon={<FaUserMinus size={18} />}
                  accent="danger"
                />
                <StatCard
                  title="Employees Stayed"
                  value={analytics.overview.employeesStayed}
                  icon={<FaUserCheck size={18} />}
                  accent="success"
                />
                <StatCard
                  title="Attrition Rate"
                  value={
                    analytics.overview.attritionRate !== null
                      ? `${analytics.overview.attritionRate}%`
                      : "N/A"
                  }
                  icon={<FaPercentage size={18} />}
                  accent="warning"
                />
              </div>

              {/* Data Quality & Duplicate Disclosure */}
              <AttritionQualityPanel dataset={analytics.dataset} />

              {/* Descriptive Charts */}
              <AttritionChartsSection analytics={analytics} />

              {/* Sanitized Preview Table */}
              <AttritionPreviewTable
                previewRows={analytics.previewRows}
                columnMapping={analytics.dataset?.column_mapping}
              />

              {/* Methodology & Limitations */}
              <Card
                title="Scope & Methodology Notes"
                description="Descriptive analytics boundaries for uploaded employee datasets"
              >
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <FaChartLine className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                  <p>
                    All metrics above are descriptive historical aggregations
                    computed solely from the selected uploaded employee dataset
                    (<code className="font-mono">Employees Left ÷ Total Valid Records</code>).
                    This module is completely isolated from Workzen
                    internship records, does not perform predictive machine
                    learning scoring, and preserves duplicate rows as disclosed
                    above.
                  </p>
                </div>
              </Card>
            </>
          )
        )}
      </div>

      {/* Delete Dataset Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingDataset)}
        onClose={() => setDeletingDataset(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Uploaded Dataset"
        message={`Are you sure you want to delete "${deletingDataset?.file_name}" and all ${deletingDataset?.total_rows || 0} associated employee records? This action cannot be undone.`}
        loading={isDeleting}
      />
    </DashboardLayout>
  );
}

export default EmployeeAttrition;
