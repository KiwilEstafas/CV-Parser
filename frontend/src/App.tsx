import { useState } from "react";
import { ProfilePreview } from "./components/ProfilePreview";
import { UploadPanel } from "./components/UploadPanel";
import { copy } from "./i18n";
import {
  buildProfileDownload,
  normalizeApiErrorMessage,
  validateUploadFile,
} from "./utils/cv";
import type { CVData, ParseResponse } from "./types/cv";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export default function App() {
  const [cvData, setCvData] = useState<CVData | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasParsedData, setHasParsedData] = useState(false);

  const handleFileUpload = async (file: File) => {
    setSelectedFileName(file.name);
    setErrorMessage(null);

    const validationError = validateUploadFile(file);

    if (validationError) {
      setCvData(null);
      setHasParsedData(false);
      setErrorMessage(validationError);
      return;
    }

    setIsLoading(true);
    setCvData(null);
    setHasParsedData(false);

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

      setCvData(payload.data);
      setHasParsedData(true);
    } catch (error) {
      setCvData(null);
      setHasParsedData(false);
      setErrorMessage(
        error instanceof Error ? error.message : copy.app.genericParseError,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!cvData) {
      return;
    }

    const fileName = createDownloadName(cvData, selectedFileName);
    const blob = new Blob([buildProfileDownload(cvData)], {
      type: "text/plain;charset=utf-8",
    });
    const blobUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");

    downloadLink.href = blobUrl;
    downloadLink.download = `${fileName}.txt`;
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    URL.revokeObjectURL(blobUrl);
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
          data={cvData}
          errorMessage={errorMessage}
          hasParsedData={hasParsedData}
          isLoading={isLoading}
          onDownload={handleDownload}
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
