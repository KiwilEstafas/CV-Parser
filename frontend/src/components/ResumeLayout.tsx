import type { ReactNode } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CodeXml,
  Globe,
  Link2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { copy } from "../i18n";
import type { CVData, EducationItem, ExperienceItem } from "../types/cv";

type ResumeLayoutProps = {
  data: CVData | null;
  hasParsedData: boolean;
  leadingContent?: ReactNode;
  profileVisual?: ReactNode;
};

type IconName =
  | "education"
  | "email"
  | "experience"
  | "linkedin"
  | "location"
  | "phone"
  | "skills"
  | "website";

const ICONS = {
  education: Building2,
  email: Mail,
  experience: BriefcaseBusiness,
  linkedin: Link2,
  location: MapPin,
  phone: Phone,
  skills: CodeXml,
  website: Globe,
} as const;

export function ResumeLayout({
  data,
  hasParsedData,
  leadingContent,
  profileVisual,
}: ResumeLayoutProps) {
  const profileName = getProfileName(data);
  const showDataQualityStates = hasParsedData && Boolean(data);
  const useCompactCareerLayout =
    showDataQualityStates && (data?.experience.length ?? 0) <= 1;
  const summary = hasText(data?.summary)
    ? data?.summary
    : showDataQualityStates
      ? copy.preview.missingSummary
      : copy.preview.emptySummary;
  const isSummaryPlaceholder = !hasText(data?.summary) && !showDataQualityStates;
  const summaryMissing = showDataQualityStates && !hasText(data?.summary);
  const contactItems: Array<{
    href: string | null;
    icon: IconName;
    label: string;
    printValue?: string | null;
    value?: string | null;
  }> = [
    {
      href: createContactHref("email", data?.contact.email),
      icon: "email",
      label: copy.preview.contactLabels.email,
      printValue: data?.contact.email,
      value: data?.contact.email,
    },
    {
      href: null,
      icon: "phone",
      label: copy.preview.contactLabels.phone,
      value: data?.contact.phone,
    },
    {
      href: null,
      icon: "location",
      label: copy.preview.contactLabels.location,
      value: data?.contact.location,
    },
    {
      href: createContactHref("linkedin", data?.contact.linkedin),
      icon: "linkedin",
      label: copy.preview.contactLabels.linkedin,
      printValue: createPrintableLinkValue("linkedin", data?.contact.linkedin),
      value: data?.contact.linkedin,
    },
    {
      href: createContactHref("website", data?.contact.website),
      icon: "website",
      label: copy.preview.contactLabels.website,
      printValue: createPrintableLinkValue("website", data?.contact.website),
      value: data?.contact.website,
    },
  ];

  return (
    <article className="profile-card">
      {leadingContent}

      <header className="profile-hero">
        <div className="avatar-frame" aria-hidden="true">
          {profileVisual ?? <ResumeAvatarPlaceholder />}
        </div>

        <div className="profile-headline">
          <p className="profile-label">{copy.preview.profileLabel}</p>
          <h2>{profileName}</h2>
          <div className={`summary-panel ${summaryMissing ? "is-missing" : ""}`}>
            <p
              className={`summary-copy ${isSummaryPlaceholder ? "is-placeholder" : ""}`}
            >
              {summary}
            </p>
            {summaryMissing ? (
              <span className="field-state-pill">
                {copy.preview.statusLabels.summaryMissing}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <div className="info-grid">
        {contactItems.map((item) => (
          <InfoField
            href={item.href}
            icon={item.icon}
            key={item.label}
            label={item.label}
            placeholder={copy.preview.contactPlaceholder(item.label)}
            printValue={item.printValue}
            showMissingState={showDataQualityStates}
            value={item.value}
          />
        ))}
      </div>

      <section className="content-section editorial-stack-band">
        <div className="section-title-row editorial-section-title-row">
          <SectionHeading icon="skills" title={copy.preview.sections.skills} />
        </div>

        {data?.skills.length ? (
          <div className="skill-cloud editorial-skill-cloud">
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
          <EmptyBlock
            description={showDataQualityStates ? null : copy.preview.emptySkills}
            showMissingState={showDataQualityStates}
            title={
              showDataQualityStates
                ? copy.preview.missingSkillsTitle
                : copy.preview.emptySkillsTitle
            }
          />
        )}
      </section>

      <div
        className={`editorial-main-grid ${useCompactCareerLayout ? "is-compact" : ""}`}
      >
        <section className="content-section editorial-career-section">
          <div className="section-title-row editorial-section-title-row">
            <SectionHeading
              icon="experience"
              title={copy.preview.sections.experience}
            />
          </div>

          {data?.experience.length ? (
            <div className="timeline-list">
              {data.experience.map((item, index) => (
                <ExperienceTimelineItem
                  item={item}
                  key={`${item.company}-${index}`}
                  showMissingState={showDataQualityStates}
                />
              ))}
            </div>
          ) : (
            <EmptyBlock
              description={
                showDataQualityStates
                  ? null
                  : copy.preview.emptyExperienceDescription
              }
              showMissingState={showDataQualityStates}
              title={
                showDataQualityStates
                  ? copy.preview.missingExperienceTitle
                  : copy.preview.emptyExperienceTitle
              }
            />
          )}
        </section>

        <div className="editorial-side-column">
          <section className="content-section editorial-side-section">
            <div className="section-title-row editorial-section-title-row">
              <SectionHeading
                icon="education"
                title={copy.preview.sections.education}
              />
            </div>

            <div className="stack-list editorial-secondary-list">
              {data?.education.length ? (
                data.education.map((item, index) => (
                  <EducationCard
                    item={item}
                    key={`${item.institution}-${index}`}
                    showMissingState={showDataQualityStates}
                  />
                ))
              ) : (
                <EmptyBlock
                  description={
                    showDataQualityStates
                      ? null
                      : copy.preview.emptyEducationDescription
                  }
                  showMissingState={showDataQualityStates}
                  title={
                    showDataQualityStates
                      ? copy.preview.missingEducationTitle
                      : copy.preview.emptyEducationTitle
                  }
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}

export function ResumeAvatarPlaceholder() {
  return (
    <div className="avatar-placeholder">
      <span className="avatar-head" />
      <span className="avatar-body" />
    </div>
  );
}

type InfoFieldProps = {
  href?: string | null;
  icon: IconName;
  label: string;
  placeholder: string;
  printValue?: string | null;
  showMissingState: boolean;
  value?: string | null;
};

function InfoField({
  href,
  icon,
  label,
  placeholder,
  printValue,
  showMissingState,
  value,
}: InfoFieldProps) {
  const hasValue = Boolean(value && value.trim().length > 0);
  const isExternalLink = Boolean(href && /^https?:\/\//i.test(href));

  return (
    <article
      className={`info-field ${!hasValue && showMissingState ? "is-missing" : ""}`}
    >
      <p className="info-field-label">
        <IconMark className="info-field-icon" name={icon} />
        <span>{label}</span>
      </p>
      {hasValue ? (
        href ? (
          <a
            className="info-field-link"
            href={href}
            rel={isExternalLink ? "noreferrer" : undefined}
            target={isExternalLink ? "_blank" : undefined}
          >
            <span className="info-field-link-screen">{value}</span>
            <span aria-hidden="true" className="info-field-link-print">
              {printValue && printValue.trim().length > 0 ? printValue : value}
            </span>
          </a>
        ) : (
          <span>{value}</span>
        )
      ) : showMissingState ? (
        <span className="field-state-pill">
          {copy.preview.statusLabels.fieldMissing}
        </span>
      ) : (
        <span className="is-placeholder">{placeholder}</span>
      )}
    </article>
  );
}

function SectionHeading({
  icon,
  title,
}: {
  icon: IconName;
  title: string;
}) {
  return (
    <div className="section-heading">
      <IconMark className="section-heading-icon" name={icon} />
      <h3>{title}</h3>
    </div>
  );
}

function ExperienceTimelineItem({
  item,
  showMissingState,
}: {
  item: ExperienceItem;
  showMissingState: boolean;
}) {
  const company = item.company ?? copy.preview.infoFieldFallbacks.experienceCompany;
  const role = item.role ?? copy.preview.infoFieldFallbacks.experienceTitle;
  const period = [item.start_date, item.end_date].filter(Boolean).join(" - ");
  const year = getTimelineYear(item);
  const isIncomplete =
    showMissingState &&
    (!hasText(item.company) || !hasText(item.role) || !hasText(item.start_date));

  return (
    <article className="timeline-entry">
      <div className={`timeline-year ${year ? "" : "is-placeholder"}`}>
        {year || copy.preview.infoFieldFallbacks.timelineYearFallback}
      </div>

      <div className="timeline-body">
        <div className="entry-heading-row">
          <h4 className={isSoftValue(company) ? "is-placeholder" : ""}>
            {company}
          </h4>
          {isIncomplete ? (
            <span className="entry-state-pill">
              {copy.preview.statusLabels.entryIncomplete}
            </span>
          ) : null}
        </div>
        <p className={`timeline-role ${isSoftValue(role) ? "is-placeholder" : ""}`}>
          {role}
        </p>

        {period ? <p className="timeline-period">{period}</p> : null}

        {item.highlights.length ? (
          <ul className="entry-list timeline-highlights">
            {item.highlights.slice(0, 2).map((highlight, index) => (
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
      </div>
    </article>
  );
}

function EducationCard({
  item,
  showMissingState,
}: {
  item: EducationItem;
  showMissingState: boolean;
}) {
  const degree = item.degree ?? copy.preview.infoFieldFallbacks.educationTitle;
  const institution =
    item.institution ?? copy.preview.infoFieldFallbacks.educationInstitution;
  const period = [item.start_date, item.end_date].filter(Boolean).join(" - ");
  const isIncomplete =
    showMissingState && (!hasText(item.institution) || !hasText(item.degree));

  return (
    <article
      className={`entry-card editorial-secondary-card ${isIncomplete ? "is-missing" : ""}`}
    >
      <div className="secondary-card-body">
        <div className="entry-heading-row">
          <h4 className={isSoftValue(institution) ? "is-placeholder" : ""}>
            {institution}
          </h4>
          {isIncomplete ? (
            <span className="entry-state-pill">
              {copy.preview.statusLabels.entryIncomplete}
            </span>
          ) : null}
        </div>
        <p className={isSoftValue(degree) ? "is-placeholder" : ""}>{degree}</p>
        {period ? <span className="secondary-card-period">{period}</span> : null}
      </div>
    </article>
  );
}

function EmptyBlock({
  description,
  showMissingState,
  title,
}: {
  description?: string | null;
  showMissingState: boolean;
  title: string;
}) {
  return (
    <article className={`empty-card ${showMissingState ? "is-missing" : ""}`}>
      <h4>{title}</h4>
      {description ? <p>{description}</p> : null}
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

function getTimelineYear(item: ExperienceItem) {
  const detectedYear = extractYear(item.start_date) ?? extractYear(item.end_date);
  return detectedYear ? String(detectedYear) : null;
}

function extractYear(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const match = value.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function createContactHref(
  kind: "email" | "linkedin" | "website",
  value: string | null | undefined,
) {
  if (!value || !value.trim()) {
    return null;
  }

  const trimmedValue = value.trim();

  if (kind === "email") {
    return `mailto:${trimmedValue}`;
  }

  return normalizeExternalUrl(trimmedValue);
}

function normalizeExternalUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function createPrintableLinkValue(
  kind: "linkedin" | "website",
  value: string | null | undefined,
) {
  if (!value || !value.trim()) {
    return null;
  }

  return kind === "linkedin" || kind === "website"
    ? normalizeExternalUrl(value.trim())
    : value.trim();
}

function IconMark({
  className,
  name,
}: {
  className?: string;
  name: IconName;
}) {
  const Icon = ICONS[name];

  return (
    <span aria-hidden="true" className={className}>
      <Icon size={16} strokeWidth={1.8} />
    </span>
  );
}

function hasText(value: string | null | undefined) {
  return Boolean(value && value.trim().length > 0);
}

function isSoftValue(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  return /nueva|pendiente|confirmar|construccion/i.test(value);
}
