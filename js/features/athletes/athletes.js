import { emptyState } from '../../ui/components.js';
import { page, linkCard } from '../../ui/page.js';
import { go } from '../../ui/nav.js';
import { listAthletes } from '../../data/repositories/athletes.js';
import { ageFrom, join } from '../../domain/format.js';
import { athleteForm } from './athlete-form.js';
import { athleteProfile } from './athlete-profile.js';

/** Athletes screen. CUSTOMIZE: edit the words between the quotes. */
export async function athletesScreen([id, mode] = []) {
  if (id === 'new' || mode === 'edit') return athleteForm(id);
  if (id) return athleteProfile(id);

  const athletes = await listAthletes();
  const content = athletes.length
    ? athletes.map((athlete) => linkCard(`athletes/${athlete.id}`, athlete.name,
      join(athlete.experience, ageFrom(athlete.birthDate) != null && `${ageFrom(athlete.birthDate)} years`)))
    : [emptyState('No profiles yet', 'Create your first athlete profile.')];

  return page({ heading: 'Athletes', action: ['Add profile', () => go('athletes/new')] }, ...content);
}
