import { useEffect, useState } from "react";
import { Lottie } from "lottie-react";
import { APP_ASSETS } from "../config/assets";
import { copy } from "../i18n";
import type { CVData } from "../types/cv";
import {
  ResumeAvatarPlaceholder,
  ResumeLayout,
} from "./ResumeLayout";

type ProfilePreviewProps = {
  data: CVData | null;
  errorMessage: string | null;
  hasParsedData: boolean;
  isDownloadDisabled?: boolean;
  isDownloading?: boolean;
  isLoading: boolean;
  onDownload: () => void;
};

export function ProfilePreview({
  data,
  errorMessage,
  hasParsedData,
  isDownloadDisabled = true,
  isDownloading = false,
  isLoading,
  onDownload,
}: ProfilePreviewProps) {
  const [showProfileVisual, setShowProfileVisual] = useState(true);
  const [profileAnimationData, setProfileAnimationData] = useState<object | null>(
    null,
  );

  const previewState = getPreviewState({
    data,
    errorMessage,
    isLoading,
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
        leadingContent={
          previewState ? (
            <PreviewStateBanner
              description={previewState.description}
              title={previewState.title}
              variant={previewState.variant}
            />
          ) : null
        }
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
      />

      <div className="action-strip">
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
  variant: "error" | "loading";
}) {
  return (
    <aside className={`preview-state-banner is-${variant}`}>
      <p className="preview-state-title">{title}</p>
      <p className="preview-state-copy">{description}</p>
    </aside>
  );
}

function getPreviewState({
  data,
  errorMessage,
  isLoading,
}: {
  data: CVData | null;
  errorMessage: string | null;
  isLoading: boolean;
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

  return null;
}
