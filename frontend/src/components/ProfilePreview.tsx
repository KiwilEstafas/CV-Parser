import { useEffect, useState } from "react";
import { Lottie } from "lottie-react";
import { APP_ASSETS } from "../config/assets";
import { copy } from "../i18n";
import type { CVData } from "../types/cv";
import type { CvValidationErrors } from "../utils/cv";
import {
  ResumeAvatarPlaceholder,
  ResumeLayout,
} from "./ResumeLayout";

type ProfilePreviewProps = {
  data: CVData | null;
  errorMessage: string | null;
  hasParsedData: boolean;
  isEditDisabled?: boolean;
  isEditMode?: boolean;
  isDownloadDisabled?: boolean;
  isDownloading?: boolean;
  isLoading: boolean;
  onDataChange: (nextData: CVData) => void;
  onDownload: () => void;
  onToggleEditMode: () => void;
  validationErrors?: CvValidationErrors | null;
};

export function ProfilePreview({
  data,
  errorMessage,
  hasParsedData,
  isEditDisabled = true,
  isEditMode = false,
  isDownloadDisabled = true,
  isDownloading = false,
  isLoading,
  onDataChange,
  onDownload,
  onToggleEditMode,
  validationErrors = null,
}: ProfilePreviewProps) {
  const [showProfileVisual, setShowProfileVisual] = useState(true);
  const [profileAnimationData, setProfileAnimationData] = useState<object | null>(
    null,
  );

  const previewState = getPreviewState({
    data,
    errorMessage,
    isLoading,
    validationErrors,
  });

  useEffect(() => {
    let isActive = true;

    fetch(APP_ASSETS.profileLottie)
      .then((response) => {
        if (!response.ok) {
          throw new Error("No se pudo cargar el Lottie.");
        }

        return response.json();
      })
      .then((animationData) => {
        if (isActive) {
          setProfileAnimationData(animationData);
          setShowProfileVisual(true);
        }
      })
      .catch(() => {
        if (isActive) {
          setShowProfileVisual(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section className="preview-stage panel-surface">
      <ResumeLayout
        data={data}
        hasParsedData={hasParsedData}
        isEditMode={isEditMode}
        leadingContent={
          previewState ? (
            <PreviewStateBanner
              description={previewState.description}
              title={previewState.title}
              variant={previewState.variant}
            />
          ) : null
        }
        onDataChange={onDataChange}
        profileVisual={
          showProfileVisual && profileAnimationData ? (
            <Lottie
              autoplay
              className="avatar-lottie"
              loop
              src={profileAnimationData}
              rendererSettings={{
                preserveAspectRatio: "xMidYMid meet",
              }}
            />
          ) : (
            <ResumeAvatarPlaceholder />
          )
        }
        validationErrors={validationErrors}
      />

      <div className="action-strip">
        <button
          aria-pressed={isEditMode}
          className={`action-button is-secondary ${isEditMode ? "is-active" : ""}`}
          disabled={isEditDisabled}
          onClick={onToggleEditMode}
          type="button"
        >
          {isEditMode
            ? copy.preview.finishEditingButton
            : copy.preview.editButton}
        </button>
        <button
          aria-busy={isDownloading || undefined}
          className={`action-button is-primary ${isDownloading ? "is-loading" : ""}`}
          disabled={isDownloadDisabled || isDownloading}
          onClick={onDownload}
          type="button"
        >
          {isDownloading
            ? copy.preview.downloadingButton
            : copy.preview.downloadButton}
        </button>
      </div>
    </section>
  );
}

function PreviewStateBanner({
  description,
  title,
  variant,
}: {
  description: string;
  title: string;
  variant: "error" | "loading" | "warning";
}) {
  return (
    <aside
      className={`preview-state-banner is-${variant}`}
      role={variant === "warning" || variant === "error" ? "alert" : undefined}
    >
      <p className="preview-state-title">{title}</p>
      <p className="preview-state-copy">{description}</p>
    </aside>
  );
}

function getPreviewState({
  data,
  errorMessage,
  isLoading,
  validationErrors,
}: {
  data: CVData | null;
  errorMessage: string | null;
  isLoading: boolean;
  validationErrors: CvValidationErrors | null;
}) {
  if (isLoading) {
    return {
      description: copy.preview.statePanel.loadingDescription,
      title: copy.preview.statePanel.loadingTitle,
      variant: "loading" as const,
    };
  }

  if (errorMessage && !data) {
    return {
      description: errorMessage || copy.preview.statePanel.errorDescription,
      title: copy.preview.statePanel.errorTitle,
      variant: "error" as const,
    };
  }

  if (data && validationErrors?.hasErrors) {
    return {
      description:
        validationErrors.messages.join(" ") || copy.preview.validationDescription,
      title: copy.preview.validationTitle,
      variant: "warning" as const,
    };
  }

  return null;
}
