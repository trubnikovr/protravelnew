# Mobile system messages

System messages are short operational banners controlled by the backend.
They are independent from user news and notifications.

## Contract

`GET /api/v1/news/unread-status` returns unread news status and active system messages together. `GET /api/v1/system-messages` remains public for existing clients and returns active messages ordered by
the most recently updated first. Supported types are:

- `info` — informational purple banner;
- `warning` — warning shown as a yellow banner;
- `alert` — critical message shown as a red banner.

The legacy `error` type remains supported and is displayed as an alert.

Inactive messages are never returned to mobile clients. The mobile cache is
fresh for 30 seconds and refreshes while the application is active and when it
returns to the foreground.

## Administration

Authenticated administrators manage records through:

- `GET /api/v1/dashboard/system-messages` — all records;
- `POST /api/v1/dashboard/system-messages` — create;
- `PATCH /api/v1/dashboard/system-messages/:id` — edit or activate/deactivate;
- `DELETE /api/v1/dashboard/system-messages/:id` — delete.

Read and write operations require `content.read` and `content.write`
respectively. Message text is limited to 500 characters.

The demo seed creates one active `info` record.
