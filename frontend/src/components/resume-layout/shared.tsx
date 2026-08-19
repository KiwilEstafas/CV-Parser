import {
  BriefcaseBusiness,
  Building2,
  CodeXml,
  Globe,
  Link2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { copy } from "../../i18n";
import { FIELD_LIMITS } from "../../utils/cv";

export type IconName =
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

export function ResumeAvatarPlaceholder() {
  return (
    <div className="avatar-placeholder">
      <span className="avatar-head" />
      <span className="avatar-body" />
    </div>
  );
}

export function InfoField({
  errorMessage,
  href,
  icon,
  inputMode = "text",
  isEditMode,
  label,
  maxLength,
  onBlur,
  onChange,
  placeholder,
  showMissingState,
  value,
}: {
  errorMessage?: string | null;
  href?: string | null;
  icon: IconName;
  inputMode?: "email" | "tel" | "text" | "url";
  isEditMode: boolean;
  label: string;
  maxLength: number;
  onBlur?: () => void;
  onChange?: (value: string) => void;
  placeholder: string;
  showMissingState: boolean;
  value?: string | null;
}) {
  const hasValue = Boolean(value && value.trim().length > 0);
  const isExternalLink = Boolean(href && /^https?:\/\//i.test(href));

  return (
    <article
      className={[
        "info-field",
        !hasValue && showMissingState ? "is-missing" : "",
        errorMessage ? "has-validation-error" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {isEditMode ? (
        <EditorField
          ariaLabel={label}
          className="inline-editor-stack"
          errorMessage={errorMessage}
          inputClassName="inline-editor-input"
          inputMode={inputMode}
          label={label}
          maxLength={maxLength}
          onBlur={onBlur}
          onChange={onChange}
          placeholder={placeholder}
          value={value ?? ""}
        />
      ) : (
        <>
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
                {value}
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
          {errorMessage ? (
            <p className="inline-field-error entry-inline-error" role="alert">
              {errorMessage}
            </p>
          ) : null}
        </>
      )}
    </article>
  );
}

export function SectionHeading({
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

export function IconMark({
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

export function EmptyBlock({
  actionLabel,
  description,
  onAction,
  showMissingState,
  title,
}: {
  actionLabel?: string;
  description?: string | null;
  onAction?: () => void;
  showMissingState: boolean;
  title: string;
}) {
  return (
    <article className={`empty-card ${showMissingState ? "is-missing" : ""}`}>
      <h4>{title}</h4>
      {description ? <p>{description}</p> : null}
      {actionLabel && onAction ? (
        <div className="empty-card-actions">
          <SectionActionButton label={actionLabel} onClick={onAction} />
        </div>
      ) : null}
    </article>
  );
}

export function EditableSkillPill({
  index,
  onBlur,
  onChange,
  onRemove,
  value,
}: {
  index: number;
  onBlur: () => void;
  onChange: (value: string) => void;
  onRemove: () => void;
  value: string;
}) {
  return (
    <div className="skill-pill editable-skill-pill">
      <input
        aria-label={`${copy.preview.sections.skills} ${index + 1}`}
        className="editable-skill-input"
        maxLength={FIELD_LIMITS.skill}
        onBlur={onBlur}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        placeholder={copy.preview.actions.addSkill}
        type="text"
        value={value}
      />
      <IconActionButton
        label={`${copy.preview.actions.removeSkill} ${index + 1}`}
        onClick={onRemove}
      />
    </div>
  );
}

export function SectionActionButton({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) {
  return (
    <button className="section-action-button" onClick={onClick} type="button">
      <Plus size={14} strokeWidth={2.2} />
      <span>{label}</span>
    </button>
  );
}

export function IconActionButton({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="icon-action-button"
      onClick={onClick}
      type="button"
    >
      <Trash2 size={16} strokeWidth={1.9} />
    </button>
  );
}

export function EditorField({
  ariaLabel,
  className,
  errorMessage,
  inputClassName,
  inputMode = "text",
  label,
  max,
  maxLength,
  multiline = false,
  onBlur,
  onChange,
  placeholder,
  type = "text",
  value,
}: {
  ariaLabel: string;
  className?: string;
  errorMessage?: string | null;
  inputClassName?: string;
  inputMode?: "email" | "tel" | "text" | "url";
  label: string;
  max?: string;
  maxLength?: number;
  multiline?: boolean;
  onBlur?: () => void;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: "month" | "text";
  value: string;
}) {
  return (
    <label
      className={[
        className ?? "inline-editor-stack",
        errorMessage ? "has-validation-error" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="inline-editor-label">{label}</span>
      {multiline ? (
        <textarea
          aria-invalid={errorMessage ? true : undefined}
          aria-label={ariaLabel}
          className={inputClassName}
          maxLength={maxLength}
          onBlur={onBlur}
          onChange={(event) => {
            onChange?.(event.target.value);
          }}
          placeholder={placeholder}
          rows={5}
          value={value}
        />
      ) : (
        <input
          aria-invalid={errorMessage ? true : undefined}
          aria-label={ariaLabel}
          className={inputClassName}
          inputMode={inputMode}
          max={type === "month" ? max : undefined}
          maxLength={type === "month" ? undefined : maxLength}
          onBlur={onBlur}
          onChange={(event) => {
            onChange?.(event.target.value);
          }}
          placeholder={placeholder}
          type={type}
          value={value}
        />
      )}
      {maxLength ? (
        <span className="inline-editor-count">{value.length}/{maxLength}</span>
      ) : null}
      {errorMessage ? (
        <p className="inline-field-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </label>
  );
}

export function getProfileName(
  data: {
    name?: string | null;
    personal_info: {
      full_name?: string | null;
      first_name?: string | null;
      last_name?: string | null;
    };
  } | null,
) {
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

export function getTimelineYear(item: {
  start_date?: string | null;
  end_date?: string | null;
}) {
  const detectedYear = extractYear(item.start_date) ?? extractYear(item.end_date);
  return detectedYear ? String(detectedYear) : null;
}

export function createContactHref(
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

export function hasText(value: string | null | undefined) {
  return Boolean(value && value.trim().length > 0);
}

export function isSoftValue(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  return /nueva|pendiente|confirmar|construccion/i.test(value);
}

function extractYear(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const match = value.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function normalizeExternalUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}
