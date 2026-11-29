/** Starting point of the app. */
import { startRouter } from './router.js';
import { toast } from './ui/components.js';
import './ui/install.js';
import { plansScreen } from './features/plans/plans.js';
import { exercisesScreen } from './features/exercises/exercises.js';
import { historyScreen } from './features/history/history.js';
import { athletesScreen } from './features/athletes/athletes.js';
import { settingsScreen } from './features/settings/settings.js';

window.addEventListener('unhandledrejection', (event) => {
  console.error(event.reason);
  toast('Something went wrong. Please try again.');
});

startRouter({
  plans: plansScreen,
  exercises: exercisesScreen,
  history: historyScreen,
  athletes: athletesScreen,
  settings: settingsScreen
}, 'plans'); // CUSTOMIZE: the screen shown when the app opens.

// Ask the phone not to delete the app's data when storage runs low.
navigator.storage?.persist?.().catch(() => {});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((error) => {
    console.error('Offline mode is unavailable:', error);
  });
}
