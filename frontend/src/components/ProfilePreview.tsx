import { useEffect, useState } from "react";
import { Lottie } from "lottie-react";
import { APP_ASSETS } from "../config/assets";
import { copy } from "../i18n";
import type { CVData, EducationItem, ExperienceItem } from "../types/cv";

type ProfilePreviewProps = {
  data: CVData | null;
  isLoading: boolean;
  onDownload: () => void;
  warnings: string[];
};

export function ProfilePreview({
  data,
  isLoading,
  onDownload,
  warnings,
}: ProfilePreviewProps) {
  const [showProfileVisual, setShowProfileVisual] = useState(true);
  const [profileAnimationData, setProfileAnimationData] = useState<object | null>(
    null,
  );

  const profileName = getProfileName(data);
  const summary = data?.summary ?? copy.preview.emptySummary;
  const contactItems = [
    { label: copy.preview.contactLabels.email, value: data?.contact.email },
    { label: copy.preview.contactLabels.phone, value: data?.contact.phone },
    { label: copy.preview.contactLabels.location, value: data?.contact.location },
    { label: copy.preview.contactLabels.linkedin, value: data?.contact.linkedin },
    { label: copy.preview.contactLabels.website, value: data?.contact.website },
  ];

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
      <article className="profile-card">
        <header className="profile-hero">
          <div className="avatar-frame" aria-hidden="true">
            {showProfileVisual && profileAnimationData ? (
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
              <div className="avatar-placeholder">
                <span className="avatar-head" />
                <span className="avatar-body" />
              </div>
            )}
          </div>

          <div className="profile-headline">
            <p className="profile-label">{copy.preview.profileLabel}</p>
            <h2>{profileName}</h2>
            <p className={`summary-copy ${data?.summary ? "" : "is-placeholder"}`}>
              {summary}
            </p>
          </div>
        </header>

        <div className="info-grid">
          {contactItems.map((item) => (
            <InfoField
              key={item.label}
              label={item.label}
              placeholder={copy.preview.contactPlaceholder(item.label)}
              value={item.value}
            />
          ))}
        </div>

        <section className="content-section">
          <div className="section-title-row">
            <h3>{copy.preview.sections.skills}</h3>
          </div>

          {data?.skills.length ? (
            <div className="skill-cloud">
              {data.skills.map((skill, index) => (
                <span
                  className={`skill-pill ${isSoftValue(skill) ? "is-placeholder" : ""}`}
                  key={`${skill}-${index}`}
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="section-empty">{copy.preview.emptySkills}</p>
          )}
        </section>

        <section className="content-section">
          <div className="section-title-row">
            <h3>{copy.preview.sections.experience}</h3>
          </div>

          <div className="stack-list">
            {data?.experience.length ? (
              data.experience.map((item, index) => (
                <ExperienceCard item={item} key={`${item.company}-${index}`} />
              ))
            ) : (
              <EmptyBlock
                description={copy.preview.emptyExperienceDescription}
                title={copy.preview.emptyExperienceTitle}
              />
            )}
          </div>
        </section>

        <section className="content-section">
          <div className="section-title-row">
            <h3>{copy.preview.sections.education}</h3>
          </div>

          <div className="stack-list">
            {data?.education.length ? (
              data.education.map((item, index) => (
                <EducationCard
                  item={item}
                  key={`${item.institution}-${index}`}
                />
              ))
            ) : (
              <EmptyBlock
                description={copy.preview.emptyEducationDescription}
                title={copy.preview.emptyEducationTitle}
              />
            )}
          </div>
        </section>
      </article>

      <div className="action-strip">
        <button
          className="action-button is-primary"
          disabled
          onClick={onDownload}
          type="button"
        >
          {copy.preview.downloadButton}
        </button>
      </div>

      {warnings.length > 0 ? (
        <aside className="warning-panel">
          <p className="warning-title">{copy.preview.warningsTitle}</p>
          <ul>
            {warnings.map((warning, index) => (
              <li key={`${warning}-${index}`}>{warning}</li>
            ))}
          </ul>
        </aside>
      ) : null}
    </section>
  );
}

type InfoFieldProps = {
  label: string;
  placeholder: string;
  value?: string | null;
};

function InfoField({ label, placeholder, value }: InfoFieldProps) {
  const hasValue = Boolean(value && value.trim().length > 0);

  return (
    <article className="info-field">
      <p>{label}</p>
      <span className={hasValue ? "" : "is-placeholder"}>
        {hasValue ? value : placeholder}
      </span>
    </article>
  );
}

function ExperienceCard({ item }: { item: ExperienceItem }) {
  const title = item.role ?? copy.preview.infoFieldFallbacks.experienceTitle;
  const company = item.company ?? copy.preview.infoFieldFallbacks.experienceCompany;
  const period = [item.start_date, item.end_date].filter(Boolean).join(" - ");

  return (
    <article className="entry-card">
      <div className="entry-header">
        <div>
          <h4 className={isSoftValue(title) ? "is-placeholder" : ""}>{title}</h4>
          <p className={isSoftValue(company) ? "is-placeholder" : ""}>{company}</p>
        </div>
        <span className={period ? "" : "is-placeholder"}>
          {period || copy.preview.infoFieldFallbacks.datesPending}
        </span>
      </div>

      {item.highlights.length ? (
        <ul className="entry-list">
          {item.highlights.map((highlight, index) => (
            <li
              className={isSoftValue(highlight) ? "is-placeholder" : ""}
              key={`${highlight}-${index}`}
            >
              {highlight}
            </li>
          ))}
        </ul>
      ) : (
        <p className="entry-placeholder">
          {copy.preview.infoFieldFallbacks.entryPlaceholder}
        </p>
      )}
    </article>
  );
}

function EducationCard({ item }: { item: EducationItem }) {
  const title = item.degree ?? copy.preview.infoFieldFallbacks.educationTitle;
  const institution =
    item.institution ?? copy.preview.infoFieldFallbacks.educationInstitution;
  const period = [item.start_date, item.end_date].filter(Boolean).join(" - ");

  return (
    <article className="entry-card">
      <div className="entry-header">
        <div>
          <h4 className={isSoftValue(title) ? "is-placeholder" : ""}>{title}</h4>
          <p className={isSoftValue(institution) ? "is-placeholder" : ""}>
            {institution}
          </p>
        </div>
        <span className={period ? "" : "is-placeholder"}>
          {period || copy.preview.infoFieldFallbacks.datesPending}
        </span>
      </div>
    </article>
  );
}

function EmptyBlock({
  description,
  title,
}: {
  description: string;
  title: string;
}) {
  return (
    <article className="empty-card">
      <h4>{title}</h4>
      <p>{description}</p>
    </article>
  );
}

function getProfileName(data: CVData | null) {
  if (!data) {
    return copy.preview.emptyProfileName;
  }

  const personalName =
    data.name ??
    data.personal_info.full_name ??
    [data.personal_info.first_name, data.personal_info.last_name]
      .filter(Boolean)
      .join(" ");

  return personalName && personalName.trim().length > 0
    ? personalName
    : copy.preview.emptyProfileName;
}

function isSoftValue(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  return /nueva|pendiente|confirmar/i.test(value);
}
