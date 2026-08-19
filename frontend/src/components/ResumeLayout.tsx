import type { ReactNode } from "react";
import { copy } from "../i18n";
import type { CVData } from "../types/cv";
import {
  addEducation,
  addExperience,
  addExperienceHighlight,
  addSkill,
  FIELD_LIMITS,
  normalizeContactField,
  normalizeEducationField,
  normalizeExperienceField,
  normalizeExperienceHighlight,
  normalizeFullName,
  normalizeSkill,
  normalizeSummary,
  removeEducation,
  removeExperience,
  removeExperienceHighlight,
  removeSkill,
  setContactField,
  setEducationField,
  setExperienceField,
  setExperienceHighlight,
  setFullName,
  setSkill,
  setSummary,
  type CvValidationErrors,
} from "../utils/cv";
import { EducationCard } from "./resume-layout/EducationCard";
import { ExperienceTimelineItem } from "./resume-layout/ExperienceTimelineItem";
import {
  EditorField,
  EditableSkillPill,
  EmptyBlock,
  InfoField,
  ResumeAvatarPlaceholder,
  SectionActionButton,
  SectionHeading,
  createContactHref,
  getProfileName,
  hasText,
  isSoftValue,
} from "./resume-layout/shared";

type ResumeLayoutProps = {
  data: CVData | null;
  hasParsedData: boolean;
  isEditMode?: boolean;
  leadingContent?: ReactNode;
  onDataChange?: (nextData: CVData) => void;
  profileVisual?: ReactNode;
  validationErrors?: CvValidationErrors | null;
};

export function ResumeLayout({
  data,
  hasParsedData,
  isEditMode = false,
  leadingContent,
  onDataChange,
  profileVisual,
  validationErrors = null,
}: ResumeLayoutProps) {
  const profileName = getProfileName(data);
  const showDataQualityStates = hasParsedData && Boolean(data);
  const canEdit = isEditMode && Boolean(data) && Boolean(onDataChange);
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
    errorMessage?: string | null;
    field: keyof CVData["contact"];
    href: string | null;
    icon: Parameters<typeof InfoField>[0]["icon"];
    inputMode?: "email" | "tel" | "text" | "url";
    label: string;
    maxLength: number;
    value?: string | null;
  }> = [
      {
        field: "email",
        href: createContactHref("email", data?.contact.email),
        icon: "email",
        inputMode: "email",
        label: copy.preview.contactLabels.email,
        maxLength: FIELD_LIMITS.email,
        value: data?.contact.email,
      },
      {
        errorMessage: validationErrors?.phone,
        field: "phone",
        href: null,
        icon: "phone",
        inputMode: "tel",
        label: copy.preview.contactLabels.phone,
        maxLength: FIELD_LIMITS.phone,
        value: data?.contact.phone,
      },
      {
        field: "location",
        href: null,
        icon: "location",
        inputMode: "text",
        label: copy.preview.contactLabels.location,
        maxLength: FIELD_LIMITS.location,
        value: data?.contact.location,
      },
      {
        field: "linkedin",
        href: createContactHref("linkedin", data?.contact.linkedin),
        icon: "linkedin",
        inputMode: "url",
        label: copy.preview.contactLabels.linkedin,
        maxLength: FIELD_LIMITS.linkedin,
        value: data?.contact.linkedin,
      },
      {
        field: "website",
        href: createContactHref("website", data?.contact.website),
        icon: "website",
        inputMode: "url",
        label: copy.preview.contactLabels.website,
        maxLength: FIELD_LIMITS.website,
        value: data?.contact.website,
      },
    ];

  const applyChange = (updater: (currentData: CVData) => CVData) => {
    if (!data || !onDataChange) {
      return;
    }

    onDataChange(updater(data));
  };

  return (
    <article className="profile-card">
      {leadingContent}

      <header className="profile-hero">
        <div className="avatar-frame" aria-hidden="true">
          {profileVisual ?? <ResumeAvatarPlaceholder />}
        </div>

        <div className="profile-headline">
          <p className="profile-label">{copy.preview.profileLabel}</p>

          {canEdit && data ? (
            <div className="headline-editor-stack">
              <InfoFieldEditorName
                onChange={applyChange}
                summaryMissing={summaryMissing}
                value={data}
              />
            </div>
          ) : (
            <>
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
            </>
          )}
        </div>
      </header>

      <div className="info-grid">
        {contactItems.map((item) => (
          <InfoField
            errorMessage={item.errorMessage}
            href={item.href}
            icon={item.icon}
            inputMode={item.inputMode}
            isEditMode={canEdit}
            key={item.label}
            label={item.label}
            maxLength={item.maxLength}
            onBlur={
              canEdit
                ? () => {
                  applyChange((currentData) =>
                    normalizeContactField(currentData, item.field),
                  );
                }
                : undefined
            }
            onChange={
              canEdit
                ? (value) => {
                  applyChange((currentData) =>
                    setContactField(currentData, item.field, value),
                  );
                }
                : undefined
            }
            placeholder={copy.preview.contactPlaceholder(item.label)}
            showMissingState={showDataQualityStates}
            value={item.value}
          />
        ))}
      </div>

      <section className="content-section editorial-stack-band">
        <div className="section-title-row editorial-section-title-row">
          <SectionHeading icon="skills" title={copy.preview.sections.skills} />
          {canEdit ? (
            <SectionActionButton
              label={copy.preview.actions.addSkill}
              onClick={() => {
                applyChange((currentData) => addSkill(currentData));
              }}
            />
          ) : null}
        </div>

        {data?.skills.length ? (
          <div className="skill-cloud editorial-skill-cloud">
            {data.skills.map((skill, index) =>
              canEdit ? (
                <EditableSkillPill
                  index={index}
                  key={`skill-${index}`}
                  onBlur={() => {
                    applyChange((currentData) => normalizeSkill(currentData, index));
                  }}
                  onChange={(value) => {
                    applyChange((currentData) => setSkill(currentData, index, value));
                  }}
                  onRemove={() => {
                    applyChange((currentData) => removeSkill(currentData, index));
                  }}
                  value={skill}
                />
              ) : (
                <span
                  className={`skill-pill ${isSoftValue(skill) ? "is-placeholder" : ""}`}
                  key={`${skill}-${index}`}
                >
                  {skill}
                </span>
              ),
            )}
          </div>
        ) : (
          <EmptyBlock
            actionLabel={canEdit ? copy.preview.actions.addSkill : undefined}
            onAction={
              canEdit
                ? () => {
                  applyChange((currentData) => addSkill(currentData));
                }
                : undefined
            }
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
            {canEdit ? (
              <SectionActionButton
                label={copy.preview.actions.addExperience}
                onClick={() => {
                  applyChange((currentData) => addExperience(currentData));
                }}
              />
            ) : null}
          </div>

          {data?.experience.length ? (
            <div className="timeline-list">
              {data.experience.map((item, index) => (
                <ExperienceTimelineItem
                  dateError={validationErrors?.experienceDateOrder[index]}
                  experienceIndex={index}
                  isEditMode={canEdit}
                  item={item}
                  key={`experience-${index}`}
                  onAddHighlight={
                    canEdit
                      ? () => {
                        applyChange((currentData) =>
                          addExperienceHighlight(currentData, index),
                        );
                      }
                      : undefined
                  }
                  onBlurField={
                    canEdit
                      ? (field) => {
                        applyChange((currentData) =>
                          normalizeExperienceField(currentData, index, field),
                        );
                      }
                      : undefined
                  }
                  onBlurHighlight={
                    canEdit
                      ? (highlightIndex) => {
                        applyChange((currentData) =>
                          normalizeExperienceHighlight(
                            currentData,
                            index,
                            highlightIndex,
                          ),
                        );
                      }
                      : undefined
                  }
                  onChangeField={
                    canEdit
                      ? (field, value) => {
                        applyChange((currentData) =>
                          setExperienceField(currentData, index, field, value),
                        );
                      }
                      : undefined
                  }
                  onChangeHighlight={
                    canEdit
                      ? (highlightIndex, value) => {
                        applyChange((currentData) =>
                          setExperienceHighlight(
                            currentData,
                            index,
                            highlightIndex,
                            value,
                          ),
                        );
                      }
                      : undefined
                  }
                  onRemove={
                    canEdit
                      ? () => {
                        applyChange((currentData) =>
                          removeExperience(currentData, index),
                        );
                      }
                      : undefined
                  }
                  onRemoveHighlight={
                    canEdit
                      ? (highlightIndex) => {
                        applyChange((currentData) =>
                          removeExperienceHighlight(
                            currentData,
                            index,
                            highlightIndex,
                          ),
                        );
                      }
                      : undefined
                  }
                  showMissingState={showDataQualityStates}
                />
              ))}
            </div>
          ) : (
            <EmptyBlock
              actionLabel={canEdit ? copy.preview.actions.addExperience : undefined}
              onAction={
                canEdit
                  ? () => {
                    applyChange((currentData) => addExperience(currentData));
                  }
                  : undefined
              }
              description={
                showDataQualityStates ? null : copy.preview.emptyExperienceDescription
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
              {canEdit ? (
                <SectionActionButton
                  label={copy.preview.actions.addEducation}
                  onClick={() => {
                    applyChange((currentData) => addEducation(currentData));
                  }}
                />
              ) : null}
            </div>

            <div className="stack-list editorial-secondary-list">
              {data?.education.length ? (
                data.education.map((item, index) => (
                  <EducationCard
                    dateError={validationErrors?.educationDateOrder[index]}
                    educationIndex={index}
                    isEditMode={canEdit}
                    item={item}
                    key={`education-${index}`}
                    onBlurField={
                      canEdit
                        ? (field) => {
                          applyChange((currentData) =>
                            normalizeEducationField(currentData, index, field),
                          );
                        }
                        : undefined
                    }
                    onChangeField={
                      canEdit
                        ? (field, value) => {
                          applyChange((currentData) =>
                            setEducationField(currentData, index, field, value),
                          );
                        }
                        : undefined
                    }
                    onRemove={
                      canEdit
                        ? () => {
                          applyChange((currentData) =>
                            removeEducation(currentData, index),
                          );
                        }
                        : undefined
                    }
                    showMissingState={showDataQualityStates}
                  />
                ))
              ) : (
                <EmptyBlock
                  actionLabel={canEdit ? copy.preview.actions.addEducation : undefined}
                  onAction={
                    canEdit
                      ? () => {
                        applyChange((currentData) => addEducation(currentData));
                      }
                      : undefined
                  }
                  description={
                    showDataQualityStates ? null : copy.preview.emptyEducationDescription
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

function InfoFieldEditorName({
  onChange,
  summaryMissing,
  value,
}: {
  onChange: (updater: (currentData: CVData) => CVData) => void;
  summaryMissing: boolean;
  value: CVData;
}) {
  return (
    <>
      <EditorField
        ariaLabel={copy.preview.fieldLabels.fullName}
        className="headline-editor-field"
        inputClassName="inline-editor-input inline-editor-input-lg"
        label={copy.preview.fieldLabels.fullName}
        maxLength={FIELD_LIMITS.fullName}
        onBlur={() => {
          onChange((currentData) => normalizeFullName(currentData));
        }}
        onChange={(nextValue) => {
          onChange((currentData) => setFullName(currentData, nextValue));
        }}
        placeholder={copy.preview.emptyProfileName}
        value={value.name ?? value.personal_info.full_name ?? ""}
      />

      <div className={`summary-panel ${summaryMissing ? "is-missing" : ""}`}>
        <EditorField
          ariaLabel={copy.preview.fieldLabels.summary}
          className="summary-editor-field"
          inputClassName="inline-editor-input inline-editor-textarea"
          label={copy.preview.fieldLabels.summary}
          maxLength={FIELD_LIMITS.summary}
          multiline
          onBlur={() => {
            onChange((currentData) => normalizeSummary(currentData));
          }}
          onChange={(nextValue) => {
            onChange((currentData) => setSummary(currentData, nextValue));
          }}
          placeholder={copy.preview.missingSummary}
          value={value.summary ?? ""}
        />
      </div>
    </>
  );
}

export { ResumeAvatarPlaceholder } from "./resume-layout/shared";
