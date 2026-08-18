import { useEffect, useId, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { Lottie } from "lottie-react";
import { APP_ASSETS } from "../config/assets";
import { copy } from "../i18n";

type UploadPanelProps = {
  errorMessage: string | null;
  hasParsedData: boolean;
  isLoading: boolean;
  onFileSelected: (file: File) => void | Promise<void>;
  selectedFileName: string | null;
};

export function UploadPanel({
  errorMessage,
  hasParsedData,
  isLoading,
  onFileSelected,
  selectedFileName,
}: UploadPanelProps) {
  const inputId = useId();
  const [isDragActive, setIsDragActive] = useState(false);
  const [scannerAnimationData, setScannerAnimationData] = useState<object | null>(
    null,
  );
  const [documentAnimationData, setDocumentAnimationData] = useState<object | null>(
    null,
  );

  useEffect(() => {
    let isActive = true;

    loadAnimation(APP_ASSETS.scannerLottie)
      .then((animationData) => {
        if (isActive) {
          setScannerAnimationData(animationData);
        }
      })
      .catch(() => {
        if (isActive) {
          setScannerAnimationData(null);
        }
      });

    loadAnimation(APP_ASSETS.documentReadyLottie)
      .then((animationData) => {
        if (isActive) {
          setDocumentAnimationData(animationData);
        }
      })
      .catch(() => {
        if (isActive) {
          setDocumentAnimationData(null);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      void onFileSelected(selectedFile);
    }

    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();

    if (!isLoading) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragActive(false);

    if (isLoading) {
      return;
    }

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile) {
      void onFileSelected(droppedFile);
    }
  };

  const isReady = hasParsedData && !isLoading;
  const dropzoneButtonLabel = selectedFileName
    ? copy.upload.replaceFileButton
    : copy.upload.selectFileButton;

  return (
    <section className="upload-stage panel-surface">
      <div className="title-frame upload-title-frame">
        <h1>{copy.upload.title}</h1>
      </div>

      <p className="panel-copy upload-panel-copy">{copy.upload.description}</p>

      <label
        className={[
          "dropzone-card",
          isDragActive ? "is-drag-active" : "",
          isLoading ? "is-loading" : "",
          isReady ? "is-ready" : "",
          errorMessage ? "has-error" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        htmlFor={inputId}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          accept="application/pdf,.pdf"
          className="visually-hidden"
          disabled={isLoading}
          id={inputId}
          onChange={handleChange}
          type="file"
        />

        {isLoading ? (
          <div className="loading-state">
            {scannerAnimationData ? (
              <Lottie
                autoplay
                className="loading-lottie"
                loop
                src={scannerAnimationData}
                rendererSettings={{
                  preserveAspectRatio: "xMidYMid meet",
                }}
              />
            ) : (
              <div className="loading-figure" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}

            <div className="upload-state-copy">
              <p className="loading-title">{copy.upload.loadingTitle}</p>
              <p className="loading-copy">{copy.upload.loadingDescription}</p>
            </div>

            <UploadFileBadge selectedFileName={selectedFileName} />
          </div>
        ) : isReady ? (
          <div className="ready-state">
            {documentAnimationData ? (
              <Lottie
                autoplay
                className="loading-lottie"
                loop
                src={documentAnimationData}
                rendererSettings={{
                  preserveAspectRatio: "xMidYMid meet",
                }}
              />
            ) : (
              <div className="ready-badge">{copy.upload.readyFallbackBadge}</div>
            )}

            <div className="upload-state-copy">
              <p className="loading-title">{copy.upload.readyTitle}</p>
              <p className="loading-copy">{copy.upload.readyDescription}</p>
            </div>

            <UploadFileBadge selectedFileName={selectedFileName} />

            <span className="dropzone-button upload-again-button">
              {copy.upload.replaceFileButton}
            </span>
          </div>
        ) : (
          <div className="dropzone-copy">
            <p className="dropzone-title">{copy.upload.idleTitle}</p>
            <p className="dropzone-subtitle">{copy.upload.idleDescription}</p>
            <span className="dropzone-button">{dropzoneButtonLabel}</span>
            {selectedFileName ? (
              <UploadFileBadge selectedFileName={selectedFileName} />
            ) : null}
          </div>
        )}
      </label>

      {errorMessage ? (
        <div className="upload-feedback" role="alert">
          <p className="error-title">{copy.upload.errorTitle}</p>
          <p className="error-caption">{errorMessage}</p>
        </div>
      ) : null}
    </section>
  );
}

function UploadFileBadge({
  selectedFileName,
}: {
  selectedFileName: string | null;
}) {
  if (!selectedFileName) {
    return null;
  }

  return (
    <div className="file-badge">
      <span className="file-badge-label">{copy.upload.currentFileLabel}</span>
      <p className="file-badge-name">{selectedFileName}</p>
    </div>
  );
}

async function loadAnimation(animationPath: string) {
  const response = await fetch(animationPath);

  if (!response.ok) {
    throw new Error(`No se pudo cargar la animacion: ${animationPath}`);
  }

  return (await response.json()) as object;
}
