import { h } from '../../ui/dom.js';
import { title, button, toast, confirmDialog } from '../../ui/components.js';
import { canInstall, isInstalled, install, onInstallChange } from '../../ui/install.js';
import { createBackup, readBackup, restoreBackup } from '../../data/backup.js';
import { getSetting, setSetting } from '../../data/repositories/settings.js';

const formatDate = (date) =>
  date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

let stopWatchingInstall = () => {};

/** Settings screen: install, backup and storage. */
export async function settingsScreen() {
  const lastBackup = await getSetting('lastBackupAt');
  const protectedStorage = await navigator.storage?.persisted?.().catch(() => false);

  return h('section', { class: 'stack' },
    title('Settings'),
    installCard(),
    backupCard(lastBackup),
    h('div', { class: 'card' },
      h('h2', {}, 'Storage'),
      h('p', { class: 'muted' }, protectedStorage
        ? 'Your data is protected from automatic cleanup. Keep making backups.'
        : 'Your phone may delete data if space runs low. Install the app and make backups.')));
}

function installCard() {
  const body = h('div', { class: 'stack' });
  const card = h('div', { class: 'card' }, h('h2', {}, 'Install'), body);

  const draw = () => {
    if (isInstalled()) {
      body.replaceChildren(h('p', { class: 'muted' }, 'You are using the installed app.'));
    } else if (canInstall()) {
      body.replaceChildren(button('Install app', install));
    } else {
      body.replaceChildren(h('p', { class: 'muted' },
        'In Chrome, open the ⋮ menu and choose "Install app" or "Add to Home screen".'));
    }
  };
  stopWatchingInstall(); // Only one listener at a time.
  stopWatchingInstall = onInstallChange(draw);
  draw();
  return card;
}

function backupCard(lastBackup) {
  const status = h('p', { class: 'muted' }, lastBackup
    ? `Last backup: ${formatDate(new Date(lastBackup))}`
    : 'No backup yet.');

  const exportButton = button('Download backup', async () => {
    exportButton.disabled = true;
    try {
      // Saved first so the date is included inside the backup.
      const now = new Date();
      const previous = await getSetting('lastBackupAt');
      await setSetting('lastBackupAt', now.toISOString());
      try {
        download(await createBackup());
      } catch (error) {
        await setSetting('lastBackupAt', previous ?? null);
        throw error;
      }
      status.textContent = `Last backup: ${formatDate(now)}`;
      toast('Backup created. Check your Downloads folder.');
    } catch (error) {
      console.error(error);
      toast(`Backup failed: ${error.message}`);
    } finally {
      exportButton.disabled = false;
    }
  });

  const picker = h('input', {
    type: 'file',
    accept: '.json,application/json',
    class: 'hidden',
    onChange: async () => {
      const file = picker.files[0];
      picker.value = ''; // Allows picking the same file again.
      if (file) await importFile(file);
    }
  });

  return h('div', { class: 'card' },
    h('h2', {}, 'Backup'),
    status,
    h('div', { class: 'stack' },
      exportButton,
      button('Restore backup', () => picker.click(), { secondary: true })),
    picker);
}

function download({ fileName, blob }) {
  const url = URL.createObjectURL(blob);
  const link = h('a', { href: url, download: fileName });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function importFile(file) {
  try {
    const backup = await readBackup(file);
    const confirmed = await confirmDialog({
      heading: 'Replace all data?',
      message: `Everything in the app will be replaced by the backup from ${formatDate(backup.exportedAt)}.`,
      confirmLabel: 'Replace data'
    });
    if (!confirmed) return;
    await restoreBackup(backup);
    toast('Backup restored.');
    window.dispatchEvent(new HashChangeEvent('hashchange')); // Redraw the screen.
  } catch (error) {
    console.error(error);
    toast(`Restore failed: ${error.message}`);
  }
}
