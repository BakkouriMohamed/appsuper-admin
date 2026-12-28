import { useId } from "react";
import { MONTHS } from "@/lib/birthday";

const DAYS = Array.from({ length: 31 }, (_, index) => String(index + 1));
const selectClass = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base";

/** Jour et mois, sans l'année. À lire avec birthdaySchema. */
export function BirthdayFields({
  defaultValue,
  hint,
  required = false,
}: {
  defaultValue?: string | null;
  hint?: string;
  required?: boolean;
}) {
  const hintId = useId();
  const [, month = "", day = ""] = defaultValue?.split("-") ?? [];
  return (
    <fieldset aria-describedby={hint && hintId}>
      <legend className="mb-2 text-sm leading-none font-medium">
        {required ? "Anniversaire" : "Anniversaire (facultatif)"}
      </legend>
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <select
          name="birthday_day"
          required={required}
          aria-label="Jour"
          defaultValue={day && String(Number(day))}
          className={selectClass}
        >
          <option value="">Jour</option>
          {DAYS.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          name="birthday_month"
          required={required}
          aria-label="Mois"
          defaultValue={month && String(Number(month))}
          className={selectClass}
        >
          <option value="">Mois</option>
          {MONTHS.map((label, index) => (
            <option key={label} value={index + 1}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {hint && (
        <p id={hintId} className="mt-2 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
