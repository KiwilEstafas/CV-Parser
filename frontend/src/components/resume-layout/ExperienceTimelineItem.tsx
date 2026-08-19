import { copy } from "../../i18n";
import type { ExperienceItem } from "../../types/cv";
import { FIELD_LIMITS, formatDateRange, getCurrentMonthInputMax, toMonthInputValue } from "../../utils/cv";
import {
  EditorField,
  IconActionButton,
  SectionActionButton,
  getTimelineYear,
  hasText,
  isSoftValue,
} from "./shared";

type ExperienceFieldName = Exclude<keyof ExperienceItem, "highlights">;

export function ExperienceTimelineItem({
  dateError,
  experienceIndex,
  isEditMode,
  item,
  onAddHighlight,
  onBlurField,
  onBlurHighlight,
  onChangeField,
  onChangeHighlight,
  onRemove,
  onRemoveHighlight,
  showMissingState,
}: {
  dateError?: string;
  experienceIndex: number;
  isEditMode: boolean;
  item: ExperienceItem;
  onAddHighlight?: () => void;
  onBlurField?: (field: ExperienceFieldName) => void;
  onBlurHighlight?: (highlightIndex: number) => void;
  onChangeField?: (field: ExperienceFieldName, value: string) => void;
  onChangeHighlight?: (highlightIndex: number, value: string) => void;
  onRemove?: () => void;
  onRemoveHighlight?: (highlightIndex: number) => void;
  showMissingState: boolean;
}) {
  const company = item.company ?? copy.preview.infoFieldFallbacks.experienceCompany;
  const currentMonthMax = getCurrentMonthInputMax();
  const role = item.role ?? copy.preview.infoFieldFallbacks.experienceTitle;
  const period = formatDateRange(item.start_date, item.end_date);
  const year = getTimelineYear(item);
  const isIncomplete =
    showMissingState &&
    (!hasText(item.company) || !hasText(item.role) || !hasText(item.start_date));

  if (isEditMode) {
    return (
      <article className="timeline-entry">
        <div className={`timeline-year ${year ? "" : "is-placeholder"}`}>
          {year || copy.preview.infoFieldFallbacks.timelineYearFallback}
        </div>

        <div className="timeline-body timeline-body-editor">
          <div className="entry-toolbar">
            <div className="entry-toolbar-status">
              {isIncomplete ? (
                <span className="entry-state-pill">
                  {copy.preview.statusLabels.entryIncomplete}
                </span>
              ) : null}
            </div>
            <IconActionButton
              label={`${copy.preview.actions.removeExperience} ${experienceIndex + 1}`}
              onClick={onRemove}
            />
          </div>

          <div className="entry-editor-grid">
            <EditorField
              ariaLabel={`${copy.preview.fieldLabels.company} ${experienceIndex + 1}`}
              inputClassName="inline-editor-input"
              label={copy.preview.fieldLabels.company}
              maxLength={FIELD_LIMITS.company}
              onBlur={() => {
                onBlurField?.("company");
              }}
              onChange={(value) => {
                onChangeField?.("company", value);
              }}
              placeholder={copy.preview.infoFieldFallbacks.experienceCompany}
              value={item.company ?? ""}
            />

            <EditorField
              ariaLabel={`${copy.preview.fieldLabels.role} ${experienceIndex + 1}`}
              inputClassName="inline-editor-input"
              label={copy.preview.fieldLabels.role}
              maxLength={FIELD_LIMITS.role}
              onBlur={() => {
                onBlurField?.("role");
              }}
              onChange={(value) => {
                onChangeField?.("role", value);
              }}
              placeholder={copy.preview.infoFieldFallbacks.experienceTitle}
              value={item.role ?? ""}
            />
          </div>

          <div className="entry-editor-grid entry-editor-grid-dates">
            <EditorField
              ariaLabel={`${copy.preview.fieldLabels.startDate} ${experienceIndex + 1}`}
              inputClassName="inline-editor-input"
              label={copy.preview.fieldLabels.startDate}
              max={currentMonthMax}
              onBlur={() => {
                onBlurField?.("start_date");
              }}
              onChange={(value) => {
                onChangeField?.("start_date", value);
              }}
              placeholder=""
              type="month"
              value={toMonthInputValue(item.start_date)}
            />

            <EditorField
              ariaLabel={`${copy.preview.fieldLabels.endDate} ${experienceIndex + 1}`}
              inputClassName="inline-editor-input"
              label={copy.preview.fieldLabels.endDate}
              max={currentMonthMax}
              onBlur={() => {
                onBlurField?.("end_date");
              }}
              onChange={(value) => {
                onChangeField?.("end_date", value);
              }}
              placeholder=""
              type="month"
              value={toMonthInputValue(item.end_date)}
            />
          </div>

          {dateError ? (
            <p className="inline-field-error entry-inline-error" role="alert">
              {dateError}
            </p>
          ) : null}

          <div className="inline-list-stack">
            <div className="inline-list-toolbar">
              <span className="inline-editor-label">
                {copy.preview.fieldLabels.highlight}
              </span>
              <SectionActionButton
                label={copy.preview.actions.addHighlight}
                onClick={onAddHighlight}
              />
            </div>

            {item.highlights.length ? (
              <div className="inline-list">
                {item.highlights.map((highlight, highlightIndex) => (
                  <div className="inline-list-item" key={`highlight-${highlightIndex}`}>
                    <EditorField
                      ariaLabel={`${copy.preview.fieldLabels.highlight} ${experienceIndex + 1}-${highlightIndex + 1}`}
                      className="inline-editor-stack"
                      inputClassName="inline-editor-input"
                      label={copy.preview.fieldLabels.highlight}
                      maxLength={FIELD_LIMITS.highlight}
                      onBlur={() => {
                        onBlurHighlight?.(highlightIndex);
                      }}
                      onChange={(value) => {
                        onChangeHighlight?.(highlightIndex, value);
                      }}
                      placeholder={copy.preview.infoFieldFallbacks.entryPlaceholder}
                      value={highlight}
                    />
                    <IconActionButton
                      label={`${copy.preview.actions.removeHighlight} ${highlightIndex + 1}`}
                      onClick={() => {
                        onRemoveHighlight?.(highlightIndex);
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="entry-placeholder">
                {copy.preview.infoFieldFallbacks.entryPlaceholder}
              </p>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="timeline-entry">
      <div className={`timeline-year ${year ? "" : "is-placeholder"}`}>
        {year || copy.preview.infoFieldFallbacks.timelineYearFallback}
      </div>

      <div className="timeline-body">
        <div className="entry-heading-row">
          <h4 className={isSoftValue(company) ? "is-placeholder" : ""}>{company}</h4>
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
        {dateError ? (
          <p className="inline-field-error entry-inline-error" role="alert">
            {dateError}
          </p>
        ) : null}

        {item.highlights.length ? (
          <ul className="entry-list timeline-highlights">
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
      </div>
    </article>
  );
}
