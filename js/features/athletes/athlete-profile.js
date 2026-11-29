import { h } from '../../ui/dom.js';
import { button, confirmDialog } from '../../ui/components.js';
import { page, infoCard, linkCard, buttonRow, run } from '../../ui/page.js';
import { formDialog } from '../../ui/dialogs.js';
import { go, replace, refresh } from '../../ui/nav.js';
import { getAthlete, deleteAthlete, listRecords, saveRecord, deleteRecord, listBodyMetrics } from '../../data/repositories/athletes.js';
import { listExercises } from '../../data/repositories/exercises.js';
import { getAllByIndex } from '../../data/db.js';
import { ageFrom, formatDay, join, today } from '../../domain/format.js';
import { RECORD_UNITS } from '../../domain/options.js';

/** One athlete: data, marks, body history and plans. */
export async function athleteProfile(id) {
  const athlete = await getAthlete(id);
  if (!athlete) throw new Error('This profile no longer exists.');
  const [records, metrics, exercises, plans] = await Promise.all([
    listRecords(id), listBodyMetrics(id), listExercises(), getAllByIndex('plans', 'athleteId', id)]);
  const exerciseName = (record) =>
    exercises.find((item) => item.id === record.exerciseId)?.name ?? record.label;

  const addMark = () => formDialog('Add mark', [
    { name: 'exerciseId', label: 'Exercise from library', type: 'select', options: exercises.map((item) => [item.id, item.name]) },
    { name: 'label', label: 'Or write a name' },
    { name: 'value', label: 'Result', type: 'number', min: 0, required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: RECORD_UNITS, required: true },
    { name: 'date', label: 'Date', type: 'date', required: true }
  ], { unit: 'kg', date: today() }, 'Save mark', async (values) => {
    if (!values.exerciseId && !values.label) throw new Error('Choose an exercise or write a name.');
    if (values.value < 0) throw new Error('The result cannot be negative.');
    await saveRecord({ ...values, id: crypto.randomUUID(), athleteId: id });
    refresh();
  });

  const markLine = (record) => h('div', { class: 'line' },
    h('div', {}, h('p', {}, `${exerciseName(record)}: ${record.value} ${record.unit}`),
      h('p', { class: 'muted' }, formatDay(record.date))),
    button('Delete', () => run(async () => {
      if (!await confirmDialog({ heading: 'Delete mark?', message: exerciseName(record), confirmLabel: 'Delete' })) return;
      await deleteRecord(record.id);
      refresh();
    }), { secondary: true }));

  return page({ heading: athlete.name, back: ['athletes', 'Athletes'] },
    buttonRow(['Edit profile', () => go(`athletes/${id}/edit`)]),
    infoCard('Athlete', [
      ['Sex', athlete.sex], ['Age', ageFrom(athlete.birthDate)], ['Experience', athlete.experience],
      ['Height (cm)', athlete.heightCm], ['Weight (kg)', athlete.weightKg],
      ['Chest (cm)', athlete.chestCm], ['Waist (cm)', athlete.waistCm], ['Hips (cm)', athlete.hipsCm],
      ['Arm (cm)', athlete.armCm], ['Thigh (cm)', athlete.thighCm]]),
    infoCard('Build and reference', [
      ['Build', athlete.build], ['Arms', athlete.armLength], ['Torso', athlete.torsoLength],
      ['Legs', athlete.legLength], ['Muscle mass', athlete.muscleMass],
      ['Somatotype', athlete.somatotype], ['Temperament', athlete.temperament]]),
    infoCard('Notes', [['Injuries', athlete.injuries], ['Notes', athlete.notes]]),
    h('div', { class: 'card' }, h('h2', {}, 'Marks'),
      ...records.map(markLine),
      buttonRow(['Add mark', addMark])),
    metrics.length > 0 && infoCard('Body history', metrics.map((entry) => [formatDay(entry.date), join(
      entry.weightKg != null && `${entry.weightKg} kg`,
      entry.chestCm != null && `chest ${entry.chestCm}`,
      entry.waistCm != null && `waist ${entry.waistCm}`,
      entry.hipsCm != null && `hips ${entry.hipsCm}`,
      entry.armCm != null && `arm ${entry.armCm}`,
      entry.thighCm != null && `thigh ${entry.thighCm}`)])),
    ...plans.map((plan) => linkCard(`plans/${plan.id}`, plan.name, 'Training plan')),
    buttonRow(['Delete profile', async () => {
      const confirmed = await confirmDialog({ heading: 'Delete profile?', message: `${athlete.name}, with all plans, marks and history, will be removed.`, confirmLabel: 'Delete' });
      if (!confirmed) return;
      await deleteAthlete(id);
      replace('athletes');
    }]));
}
