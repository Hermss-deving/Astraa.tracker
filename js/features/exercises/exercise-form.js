import { h } from '../../ui/dom.js';
import { confirmDialog, toast } from '../../ui/components.js';
import { page, buttonRow } from '../../ui/page.js';
import { buildForm } from '../../ui/forms.js';
import { replace } from '../../ui/nav.js';
import { listExercises, getImage, saveExercise, deleteExercise } from '../../data/repositories/exercises.js';
import { imageUrl, shrinkImage } from '../../data/images.js';
import { MUSCLES, JOINTS, PATTERNS, EQUIPMENT, LEVELS, TRACKING } from '../../domain/options.js';

function checkVideo(address) {
  if (!address) return;
  let protocol = '';
  try { protocol = new URL(address).protocol; } catch { /* handled below */ }
  if (protocol !== 'https:' && protocol !== 'http:') {
    throw new Error('The video link must start with https://');
  }
}

/** Screen to create ("new") or edit one exercise. */
export async function exerciseForm(id) {
  const all = await listExercises();
  const exercise = id === 'new' ? { tracking: 'reps' } : all.find((item) => item.id === id);
  if (!exercise) throw new Error('This exercise no longer exists.');
  const blob = await getImage(exercise.imageId);

  const preview = h('img', { class: blob ? 'cover' : 'hidden', src: blob ? imageUrl(blob) : null, alt: 'Cover' });
  const file = h('input', {
    type: 'file', accept: 'image/*',
    onChange: () => {
      if (!file.files[0]) return;
      preview.src = imageUrl(file.files[0]);
      preview.className = 'cover';
      remove.checked = false;
    }
  });
  const remove = h('input', { type: 'checkbox' });
  const picture = h('div', { class: 'stack' },
    h('label', { class: 'field' }, h('span', {}, 'Cover image'), file),
    preview,
    blob && h('label', {}, remove, ' Remove current image'));

  const others = all.filter((item) => item.id !== exercise.id);
  const harder = others.filter((item) => item.easierId === exercise.id).map((item) => item.name);

  // CUSTOMIZE: the questions asked for each exercise.
  const form = buildForm([
    { name: 'name', label: 'Name', required: true },
    { name: 'tracking', label: 'Measured in', type: 'select', options: TRACKING, required: true },
    { name: 'muscles', label: 'Muscles', type: 'multi', options: MUSCLES },
    { name: 'joints', label: 'Joints involved', type: 'multi', options: JOINTS },
    { name: 'pattern', label: 'Movement pattern', type: 'select', options: PATTERNS },
    { name: 'equipment', label: 'Equipment', type: 'multi', options: EQUIPMENT },
    { name: 'level', label: 'Level', type: 'select', options: LEVELS },
    { name: 'easierId', label: 'Progression from (easier exercise)', type: 'select', options: others.map((item) => [item.id, item.name]) },
    { name: 'video', label: 'Video link', type: 'url' },
    { name: 'notes', label: 'Notes', type: 'textarea' }
  ], exercise, {
    submitLabel: 'Save exercise',
    extra: [picture],
    onSubmit: async (values) => {
      checkVideo(values.video);
      const newImage = file.files[0] ? await shrinkImage(file.files[0]) : undefined;
      await saveExercise({ ...exercise, ...values, id: exercise.id ?? crypto.randomUUID() },
        { newImage, removeImage: remove.checked });
      toast('Exercise saved.');
      replace('exercises');
    }
  });
  form.noValidate = true;

  return page({ heading: exercise.id ? exercise.name : 'New exercise', back: ['exercises', 'Exercises'] },
    exercise.video && h('a', { class: 'text-link', href: exercise.video, target: '_blank', rel: 'noopener noreferrer' }, 'Watch video'),
    harder.length > 0 && h('p', { class: 'muted' }, `Harder versions: ${harder.join(', ')}`),
    form,
    exercise.id && buttonRow(['Delete exercise', async () => {
      const confirmed = await confirmDialog({ heading: 'Delete exercise?', message: `"${exercise.name}" will be removed.`, confirmLabel: 'Delete' });
      if (!confirmed) return;
      await deleteExercise(exercise);
      replace('exercises');
    }]));
}
