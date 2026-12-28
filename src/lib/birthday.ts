import { z } from "zod";
import { TIME_ZONE } from "@/lib/format";

export const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** L'année n'est jamais demandée. 2000 est bissextile : le 29 février est accepté. */
const YEAR = 2000;

/**
 * Jour et mois choisis dans un formulaire (voir BirthdayFields), sous la forme 2000-MM-JJ pour la base.
 * Les deux vides : pas de date. L'inscription la refuse, la fiche du client l'accepte.
 */
export const birthdaySchema = z
  .object({ birthday_day: z.string().default(""), birthday_month: z.string().default("") })
  .transform(({ birthday_day: day, birthday_month: month }, context) => {
    if (!day && !month) return undefined;
    const date = `${YEAR}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    if (day && month && z.iso.date().safeParse(date).success) return date;
    context.addIssue({ code: "custom", message: "Vérifie le jour et le mois de l'anniversaire." });
    return z.NEVER;
  });

const hourFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

/** De 9 h à midi, heure du Maroc. Couvre les passages prévus dans vercel.json, même un peu en retard. */
export function isSendingTime(now: Date) {
  const hour = Number(hourFormat.format(now));
  return hour >= 9 && hour < 12;
}
