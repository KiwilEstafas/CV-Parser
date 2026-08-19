import { copy } from "../../i18n";
import type { EducationItem } from "../../types/cv";
import { FIELD_LIMITS, formatDateRange, getCurrentMonthInputMax, toMonthInputValue } from "../../utils/cv";
import { EditorField, IconActionButton, hasText, isSoftValue } from "./shared";

type EducationFieldName = keyof EducationItem;

export function EducationCard({
  dateError,
  educationIndex,
  isEditMode,
  item,
  onBlurField,
  onChangeField,
  onRemove,
  showMissingState,
}: {
  dateError?: string;
  educationIndex: number;
  isEditMode: boolean;
  item: EducationItem;
  onBlurField?: (field: EducationFieldName) => void;
  onChangeField?: (field: EducationFieldName, value: string) => void;
  onRemove?: () => void;
  showMissingState: boolean;
}) {
  const degree = item.degree ?? copy.preview.infoFieldFallbacks.educationTitle;
  const currentMonthMax = getCurrentMonthInputMax();
  const institution =
    item.institution ?? copy.preview.infoFieldFallbacks.educationInstitution;
  const period = formatDateRange(item.start_date, item.end_date);
  const isIncomplete =
    showMissingState && (!hasText(item.institution) || !hasText(item.degree));

  if (isEditMode) {
    return (
      <article
        className={[
          "entry-card",
          "editorial-secondary-card",
          isIncomplete ? "is-missing" : "",
          dateError ? "has-validation-error" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="secondary-card-body secondary-card-body-editor">
          <div className="entry-toolbar">
            <div className="entry-toolbar-status">
              {isIncomplete ? (
                <span className="entry-state-pill">
                  {copy.preview.statusLabels.entryIncomplete}
                </span>
              ) : null}
            </div>
            <IconActionButton
              label={`${copy.preview.actions.removeEducation} ${educationIndex + 1}`}
              onClick={onRemove}
            />
          </div>

          <EditorField
            ariaLabel={`${copy.preview.fieldLabels.institution} ${educationIndex + 1}`}
            inputClassName="inline-editor-input"
            label={copy.preview.fieldLabels.institution}
            maxLength={FIELD_LIMITS.institution}
            onBlur={() => {
              onBlurField?.("institution");
            }}
            onChange={(value) => {
              onChangeField?.("institution", value);
            }}
            placeholder={copy.preview.infoFieldFallbacks.educationInstitution}
            value={item.institution ?? ""}
          />

          <EditorField
            ariaLabel={`${copy.preview.fieldLabels.degree} ${educationIndex + 1}`}
            inputClassName="inline-editor-input"
            label={copy.preview.fieldLabels.degree}
            maxLength={FIELD_LIMITS.degree}
            onBlur={() => {
              onBlurField?.("degree");
            }}
            onChange={(value) => {
              onChangeField?.("degree", value);
            }}
            placeholder={copy.preview.infoFieldFallbacks.educationTitle}
            value={item.degree ?? ""}
          />

          <div className="entry-editor-grid entry-editor-grid-dates">
            <EditorField
              ariaLabel={`${copy.preview.fieldLabels.startDate} educacion ${educationIndex + 1}`}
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
              ariaLabel={`${copy.preview.fieldLabels.endDate} educacion ${educationIndex + 1}`}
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
        </div>
      </article>
    );
  }

  return (
    <article
      className={[
        "entry-card",
        "editorial-secondary-card",
        isIncomplete ? "is-missing" : "",
        dateError ? "has-validation-error" : "",
      ]
        .filter(Boolean)
        .join(" ")}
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
        {dateError ? (
          <p className="inline-field-error entry-inline-error" role="alert">
            {dateError}
          </p>
        ) : null}
      </div>
    </article>
  );
}
