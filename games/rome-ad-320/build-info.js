'use strict';

const infoButton = document.getElementById('build-info-button');
const infoDialog = document.getElementById('build-info');
const spec = document.getElementById('build-spec');
const promptSource = document.getElementById('prompt-source');
const copyButton = document.getElementById('copy-prompt');
const copyStatus = document.getElementById('copy-status');

infoButton.hidden = new URLSearchParams(location.search).has('shot');
infoButton.addEventListener('click', () => {
  infoDialog.showModal();
  spec.scrollTop = 0;
});
infoButton.addEventListener('keydown', event => {
  if (event.key === ' ') event.stopPropagation();
});
// Keep the city's flight and tour shortcuts out of the reading controls.
infoDialog.addEventListener('keydown', event => event.stopPropagation());
infoDialog.addEventListener('click', event => {
  if (event.target === infoDialog) infoDialog.close();
});
infoDialog.addEventListener('close', () => {
  spec.hidden = false;
  promptSource.hidden = true;
  copyButton.textContent = 'Copy prompt';
  copyStatus.textContent = '';
  copyStatus.classList.remove('manual-copy');
  infoButton.focus({preventScroll: true});
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptSource.value);
  } catch {
    if (!infoDialog.open) return;
    spec.hidden = true;
    promptSource.hidden = false;
    promptSource.focus({preventScroll: true});
    promptSource.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      // Embedded browsers can disable both clipboard APIs. Leave the text selected.
    }
    if (!copied) {
      copyStatus.classList.add('manual-copy');
      copyStatus.textContent = 'Text selected. Use your device’s Copy command.';
      return;
    }
  }
  if (!infoDialog.open) return;
  spec.hidden = false;
  promptSource.hidden = true;
  copyStatus.classList.remove('manual-copy');
  copyButton.focus({preventScroll: true});
  copyButton.textContent = 'Copied';
  copyStatus.textContent = 'Prompt copied.';
});
