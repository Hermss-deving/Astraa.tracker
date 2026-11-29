import { toast } from '../../ui/components.js';
import { page } from '../../ui/page.js';
import { buildForm } from '../../ui/forms.js';
import { replace } from '../../ui/nav.js';
import { getAthlete, saveAthlete } from '../../data/repositories/athletes.js';
import { today } from '../../domain/format.js';
import { SEXES, LEVELS, BUILDS, LENGTHS, MUSCLE_MASS, SOMATOTYPES, TEMPERAMENTS } from '../../domain/options.js';

const number = (name, label, max) => ({ name, label, type: 'number', min: 0, max });
const choice = (name, label, options) => ({ name, label, type: 'select', options });

// CUSTOMIZE: the questions asked in a profile.
const FIELDS = [
  { name: 'name', label: 'Name', required: true },
  choice('sex', 'Sex', SEXES),
  { name: 'birthDate', label: 'Birth date', type: 'date' },
  choice('experience', 'Experience level', LEVELS),
  { type: 'heading', label: 'Body' },
  number('heightCm', 'Height (cm)', 260),
  number('weightKg', 'Weight (kg)', 400),
  number('chestCm', 'Chest (cm)', 300),
  number('waistCm', 'Waist (cm)', 300),
  number('hipsCm', 'Hips (cm)', 300),
  number('armCm', 'Arm (cm)', 100),
  number('thighCm', 'Thigh (cm)', 150),
  { type: 'heading', label: 'Build' },
  choice('build', 'Build', BUILDS),
  choice('armLength', 'Arm length', LENGTHS),
  choice('torsoLength', 'Torso length', LENGTHS),
  choice('legLength', 'Leg length', LENGTHS),
  choice('muscleMass', 'Muscle mass (visual)', MUSCLE_MASS),
  { type: 'heading', label: 'Personal reference only' },
  choice('somatotype', 'Somatotype (optional)', SOMATOTYPES),
  choice('temperament', 'Temperament (optional)', TEMPERAMENTS),
  { type: 'heading', label: 'Notes' },
  { name: 'injuries', label: 'Injuries', type: 'textarea' },
  { name: 'notes', label: 'Notes', type: 'textarea' }
];

/** Screen to create ("new") or edit a profile. */
export async function athleteForm(id) {
  const athlete = id === 'new' ? {} : await getAthlete(id);
  if (!athlete) throw new Error('This profile no longer exists.');
  const form = buildForm(FIELDS, athlete, {
    submitLabel: 'Save profile',
    onSubmit: async (values) => {
      if (values.birthDate > today()) throw new Error('The birth date cannot be in the future.');
      for (const field of FIELDS.filter((item) => item.type === 'number')) {
        const value = values[field.name];
        if (value != null && (value < 0 || value > field.max)) throw new Error(`Check "${field.label}".`);
      }
      const saved = { ...athlete, ...values, id: athlete.id ?? crypto.randomUUID() };
      await saveAthlete(saved);
      toast('Profile saved.');
      replace(`athletes/${saved.id}`);
    }
  });
  form.noValidate = true;
  return page({
    heading: athlete.id ? 'Edit profile' : 'New profile',
    back: athlete.id ? [`athletes/${athlete.id}`, athlete.name] : ['athletes', 'Athletes']
  }, form);
}
