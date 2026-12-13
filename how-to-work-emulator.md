# Android Emulator: запуск и проверка

## Адреса в эмуляторе

- `localhost` внутри Android Emulator указывает на сам эмулятор.
- `10.0.2.2` указывает на компьютер разработчика.
- Локальный backend проекта доступен по `http://10.0.2.2:3000/api/v1`.
- Metro обычно работает на порту `8081`.

В `apps/mobile/.env` задайте полный адрес API:

```env
API_BASE_URL=http://10.0.2.2:3000/api/v1
```

## Запуск

1. Убедитесь, что backend запущен на порту `3000`.
2. Запустите Metro из корня репозитория:

   ```sh
   npm run mobile:start
   ```

3. Убедитесь, что Android-эмулятор виден:

   ```sh
   adb devices
   ```

4. Если приложение пишет `Cannot connect to Metro`, переадресуйте порт:

   ```sh
   adb reverse tcp:8081 tcp:8081
   ```

5. После изменения `.env` перезапустите Metro с очисткой кэша и пересоберите приложение:

   ```sh
   npm run mobile:start -- --reset-cache
   npm run mobile:android
   ```

## Проверка соединения

Проверьте backend с компьютера:

```sh
curl -i http://127.0.0.1:3000/api/v1/health
```

Проверьте доступность backend-порта из эмулятора:

```sh
adb shell nc -z 10.0.2.2 3000
```

В мобильном API-клиенте включены диагностические сообщения `[API]` только для debug-сборки. Они показывают метод запроса, URL без query-параметров, HTTP-статус или сетевую ошибку. Смотрите их в терминале Metro или React Native DevTools.

## Изменения, внесённые при диагностике

- `apps/mobile/.env` содержит `API_BASE_URL=http://10.0.2.2:3000/api/v1`.
- Android debug build разрешает HTTP (`usesCleartextTraffic=true`); release build оставляет его отключённым.
- В `apps/mobile/src/shared/api/api-client.ts` добавлено debug-логирование запросов и ошибок сети.

Симптом `Cannot connect to Metro` относится к соединению эмулятора с сервером JS на порту `8081`. Пока Metro не подключён, изменения JS и диагностические логи могут не загрузиться в приложение. Само наличие этого сообщения не доказывает, что запрос API не работает.
