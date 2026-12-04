import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { reservationsApi } from "../api/services";
import { getErrorMessage } from "../api/client";
import { formatDate, toISO, validateBooking } from "../utils/format";
import { Field } from "./ui";

export default function BookingForm({ equipment }) {
  const [form, setForm] = useState({ startAt: "", durationHours: "" });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState("form");
  const navigate = useNavigate();
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      reservationsApi.create({
        equipment: equipment._id,
        startAt: toISO(form.startAt),
        durationHours: Number(form.durationHours),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reservations"] });
      navigate("/client/reservations");
    },
  });

  const change = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = validateBooking(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep("summary");
  };

  if (step === "summary") {
    const end = new Date(
      new Date(form.startAt).getTime() + Number(form.durationHours) * 3600000,
    );
    return (
      <div className="card">
        <h3>Récapitulatif</h3>
        <ul>
          <li>Matériel : {equipment.name}</li>
          <li>Magasin : {equipment.store?.name}</li>
          <li>Début : {formatDate(form.startAt)}</li>
          <li>Durée : {form.durationHours} h</li>
          <li>Fin : {formatDate(end)}</li>
        </ul>
        {mutation.isError && (
          <p className="error" role="alert">
            {getErrorMessage(mutation.error)}
          </p>
        )}
        <div className="row">
          <button
            className="btn secondary"
            onClick={() => {
              mutation.reset();
              setStep("form");
            }}
          >
            Modifier
          </button>
          <button
            className="btn"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? "Envoi…" : "Confirmer la réservation"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h3>Réserver</h3>
      <Field label="Date et heure de début" error={errors.startAt}>
        <input
          type="datetime-local"
          name="startAt"
          value={form.startAt}
          onChange={change}
        />
      </Field>
      <Field label="Durée (heures)" error={errors.durationHours}>
        <input
          type="number"
          name="durationHours"
          min="1"
          value={form.durationHours}
          onChange={change}
        />
      </Field>
      <button className="btn" type="submit">
        Voir le récapitulatif
      </button>
    </form>
  );
}
