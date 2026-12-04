export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleString("fr-FR", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

export const toISO = (local) => new Date(local).toISOString();

export function validateBooking({ startAt, durationHours }, now = new Date()) {
  const errors = {};
  if (!startAt) errors.startAt = "La date de début est obligatoire";
  else if (Number.isNaN(new Date(startAt).getTime()))
    errors.startAt = "Date invalide";
  else if (new Date(startAt) < now)
    errors.startAt = "La date de début doit être dans le futur";
  const d = Number(durationHours);
  if (!durationHours) errors.durationHours = "La durée est obligatoire";
  else if (!Number.isInteger(d) || d <= 0)
    errors.durationHours = "La durée doit être un entier strictement positif";
  else if (d > 720) errors.durationHours = "Durée maximale : 720 heures";
  return errors;
}
