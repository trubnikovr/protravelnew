# System messages

## Route and permissions

The dashboard route is `/system-messages`. It is visible with `content.read`;
creating, editing, activating, deactivating and deleting messages requires
`content.write`.

## Behavior

The table displays active and inactive operational messages from
`GET /api/v1/dashboard/system-messages`. Administrators choose an `info`, `warning` or `alert`
variant and may publish immediately or keep the record inactive. Active records
appear at the top of the mobile application. Existing `error` messages remain
available and are treated as alerts.
