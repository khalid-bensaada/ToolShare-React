import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationsApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Field } from './ui';

export default function ReservationActions({ reservation, role }) {
  const qc = useQueryClient();
  const [delayMinutes, setDelay] = useState('0');
  const [damageNotes, setNotes] = useState('');
  const [error, setError] = useState('');

  const done = () => {
    setError('');
    qc.invalidateQueries({ queryKey: ['reservations'] });
    qc.invalidateQueries({ queryKey: ['reservation', reservation._id] });
    qc.invalidateQueries({ queryKey: ['stats'] });
  };
  const opts = { onSuccess: done, onError: (e) => setError(getErrorMessage(e)) };

  const cancel = useMutation({ mutationFn: () => reservationsApi.cancel(reservation._id), ...opts });
  const handover = useMutation({ mutationFn: () => reservationsApi.handover(reservation._id), ...opts });
  const giveBack = useMutation({
    mutationFn: () => reservationsApi.giveBack(reservation._id, { delayMinutes: Number(delayMinutes) || 0, damageNotes }),
    ...opts,
  });

  const { status } = reservation;
  const canCancel = status === 'confirmée' && role !== 'gestionnaire';
  const canHandover = status === 'confirmée' && role !== 'user';
  const canReturn = status === 'en cours' && role !== 'user';
  if (!canCancel && !canHandover && !canReturn) return null;

  return (
    <div className="card">
      <h3>Actions</h3>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        {canHandover && <button className="btn" disabled={handover.isPending} onClick={() => handover.mutate()}>Enregistrer la remise</button>}
        {canCancel && <button className="btn danger" disabled={cancel.isPending} onClick={() => cancel.mutate()}>Annuler la réservation</button>}
      </div>
      {canReturn && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); giveBack.mutate(); }}>
          <Field label="Retard (minutes)">
            <input type="number" min="0" value={delayMinutes} onChange={(e) => setDelay(e.target.value)} />
          </Field>
          <Field label="Dommages constatés">
            <textarea maxLength={1000} value={damageNotes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <button className="btn" type="submit" disabled={giveBack.isPending}>Enregistrer le retour</button>
        </form>
      )}
    </div>
  );
}
