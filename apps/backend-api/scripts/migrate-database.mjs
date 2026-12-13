import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const drizzleCli = resolve(projectRoot, 'node_modules/drizzle-kit/bin.cjs');
const startedAt = Date.now();

console.log('[db:migrate] Запускаю применение миграций...');

const migration = spawn(
  process.execPath,
  [drizzleCli, 'migrate', '--config', 'apps/backend-api/drizzle.config.ts'],
  { cwd: projectRoot, stdio: 'inherit' },
);

migration.on('error', (error) => {
  console.error(`[db:migrate] Не удалось запустить drizzle-kit: ${error.message}`);
  process.exitCode = 1;
});

migration.on('close', (code, signal) => {
  const durationSeconds = ((Date.now() - startedAt) / 1000).toFixed(1);
  if (code === 0) {
    console.log(`[db:migrate] Миграции завершены успешно за ${durationSeconds} с.`);
    return;
  }

  console.error(
    `[db:migrate] Команда завершилась с ошибкой${signal ? ` (signal ${signal})` : ` (код ${code})`}.`,
  );
  process.exitCode = code ?? 1;
});
