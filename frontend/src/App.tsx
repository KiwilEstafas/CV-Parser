import { useState } from "react";
import { ProfilePreview } from "./components/ProfilePreview";
import { UploadPanel } from "./components/UploadPanel";
import { copy } from "./i18n";
import {
  cloneCvData,
  getCvValidationErrors,
  normalizeCvData,
  normalizeApiErrorMessage,
  validateUploadFile,
} from "./utils/cv";
import type { CVData, ParseResponse } from "./types/cv";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export default function App() {
  const [cvData, setCvData] = useState<CVData | null>(null);
  const [draftCvData, setDraftCvData] = useState<CVData | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasParsedData, setHasParsedData] = useState(false);
  const activeCvData = isEditMode ? draftCvData ?? cvData : cvData;
  const validationErrors = activeCvData ? getCvValidationErrors(activeCvData) : null;
  const hasValidationErrors = Boolean(validationErrors?.hasErrors);

  const handleFileUpload = async (file: File) => {
    setSelectedFileName(file.name);
    setErrorMessage(null);

    const validationError = validateUploadFile(file);

    if (validationError) {
      setCvData(null);
      setDraftCvData(null);
      setHasParsedData(false);
      setIsEditMode(false);
      setErrorMessage(validationError);
      return;
    }

    setIsLoading(true);
    setCvData(null);
    setDraftCvData(null);
    setHasParsedData(false);
    setIsEditMode(false);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/api/parse`, {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as
        | ParseResponse
        | { detail?: string }
        | null;

      if (!response.ok) {
        throw new Error(readErrorMessage(payload));
      }

      if (!payload || !("success" in payload) || !payload.success || !payload.data) {
        throw new Error(copy.app.invalidPayloadError);
      }

      setCvData(normalizeCvData(payload.data));
      setDraftCvData(null);
      setHasParsedData(true);
      setIsEditMode(false);
    } catch (error) {
      setCvData(null);
      setDraftCvData(null);
      setHasParsedData(false);
      setIsEditMode(false);
      setErrorMessage(
        error instanceof Error ? error.message : copy.app.genericParseError,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    const sourceData = activeCvData;

    if (!sourceData) {
      return;
    }

    setErrorMessage(null);
    setIsDownloading(true);
    const exportData = normalizeCvData(sourceData);

    if (!isEditMode) {
      setCvData(exportData);
    }

    try {
      const fileName = createDownloadName(exportData, selectedFileName);
      const response = await fetch(`${API_BASE_URL}/api/export-pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: exportData,
          file_name: fileName,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { detail?: string }
          | null;

        throw new Error(
          payload?.detail?.trim() || copy.app.exportFallbackError,
        );
      }

      const pdfBlob = await response.blob();
      const blobUrl = URL.createObjectURL(pdfBlob);
      const downloadLink = document.createElement("a");

      downloadLink.href = blobUrl;
      downloadLink.download = `${fileName}.pdf`;
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : copy.app.exportFallbackError,
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleProfileChange = (nextData: CVData) => {
    if (isEditMode) {
      setDraftCvData(nextData);
      return;
    }

    setCvData(nextData);
  };

  const handleToggleEditMode = () => {
    if (!cvData) {
      return;
    }

    if (isEditMode) {
      if (hasValidationErrors) {
        return;
      }

      const nextData = normalizeCvData(draftCvData ?? cvData);
      setCvData(nextData);
      setDraftCvData(null);
      setIsEditMode(false);
      return;
    }

    setDraftCvData(cloneCvData(cvData));
    setIsEditMode(true);
  };

  return (
    <main className="app-shell">
      <div className="workspace-grid">
        <UploadPanel
          errorMessage={errorMessage}
          hasParsedData={hasParsedData}
          isLoading={isLoading}
          onFileSelected={handleFileUpload}
          selectedFileName={selectedFileName}
        />

        <ProfilePreview
          data={activeCvData}
          errorMessage={errorMessage}
          hasParsedData={hasParsedData}
          isEditDisabled={
            !activeCvData ||
            isLoading ||
            isDownloading ||
            (isEditMode && hasValidationErrors)
          }
          isEditMode={isEditMode}
          isDownloadDisabled={
            !activeCvData || isLoading || isDownloading || hasValidationErrors
          }
          isDownloading={isDownloading}
          isLoading={isLoading}
          onDataChange={handleProfileChange}
          onDownload={() => {
            void handleDownload();
          }}
          onToggleEditMode={handleToggleEditMode}
          validationErrors={validationErrors}
        />
      </div>
    </main>
  );
}

function readErrorMessage(payload: ParseResponse | { detail?: string } | null) {
  if (
    payload &&
    "detail" in payload &&
    typeof payload.detail === "string" &&
    payload.detail.trim().length > 0
  ) {
    return normalizeApiErrorMessage(payload.detail);
  }

  return copy.app.parseFallbackError;
}

function createDownloadName(data: CVData, selectedFileName: string | null) {
  const candidateName =
    data.name ??
    data.personal_info.full_name ??
    selectedFileName?.replace(/\.pdf$/i, "") ??
    copy.app.downloadFallbackName;

  const sanitizedName = candidateName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return sanitizedName || copy.app.downloadFallbackName;
}
