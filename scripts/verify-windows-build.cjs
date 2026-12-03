'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const { NtExecutable, NtExecutableResource, Resource } = await import('resedit');
  const asar = await import('@electron/asar');
  const root = path.resolve(__dirname, '../dist/win-unpacked');
  const executable = NtExecutable.from(fs.readFileSync(path.join(root, 'O-Isym.exe')));
  const resources = NtExecutableResource.from(executable);
  const groups = Resource.IconGroupEntry.fromEntries(resources.entries);
  assert.ok(groups.length > 0, 'Executable icon missing');
  const hasLargeIcon = groups.some(group => group.getIconItemsFromEntries(resources.entries).some(item => {
    if (!item.isRaw()) {
      return (item.width ?? item.bitmapInfo.width) === 256 && (item.height ?? item.bitmapInfo.height) === 256;
    }
    const png = Buffer.from(item.bin);
    return png.length >= 24 && png.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
      && png.toString('ascii', 12, 16) === 'IHDR' && png.readUInt32BE(16) === 256 && png.readUInt32BE(20) === 256;
  }));
  assert.ok(hasLargeIcon, '256px app icon missing');
  const archive = path.join(root, 'resources/app.asar');
  assert.deepEqual(asar.extractFile(archive, 'app.ico'), fs.readFileSync(path.resolve(__dirname, '../app.ico')));
  for (const entry of ['electron/preload.js', 'electron/task-notifications.js', 'src/app.js', 'assets/icons/notifications/task-reminder.png']) {
    assert.ok(asar.extractFile(archive, path.normalize(entry)).length, `Missing packaged file: ${entry}`);
  }
  if (!process.argv.includes('--dir')) assert.ok(fs.readdirSync(path.dirname(root)).some(file => file.endsWith('-Setup.exe')), 'Installer missing');
  console.log('Windows executable, icon and packaged runtime verified.');
})().catch(error => { console.error(error); process.exitCode = 1; });
