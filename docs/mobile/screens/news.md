# News

## Source

PDF page 67.

## Routes

- Bottom tab: `News`;
- News stack: `NewsFeed`;
- News stack: `NewsDetails`.

## Content

- published news loaded from `GET /api/v1/news` in pages of 10, with a
  “Показать ещё” action and retry for loading the next page;
- promotion, security and general news categories;
- short `summary` text in feed cards and full `content` on the detail screen;
- card-shaped skeletons for the initial load, plus error, empty and content
  states. Cached cards stay visible during background refreshes.

The screen contains the news feed without a section header over
`news-background-v2.png`: travelers reading in a seaside cafe, illustrated in
the same blue/lavender, mustard and terracotta style as Profile and Tours.
The background remains decorative and has no embedded text or promotional
copy. It is exclusive to the News feed. It was generated using the Profile and
Tours backgrounds as style references; the prompt is in
`design/news-background-prompt.md`.

Administrators create drafts and publish or unpublish feed items through the
dashboard `/news` route backed by `/api/v1/dashboard/news`.

Every card keeps full opacity. Its top-right status dot is purple when unread
and gray when read. Every card opens `NewsDetails`; opening an unread article
also calls `POST /api/v1/news/{newsId}/read`. The backend stores `readAt` for the reader
identified by its HTTP-only cookie. The bottom-tab badge requests
`GET /api/v1/news/unread-status` once per application launch and updates its
count locally when an article is read. It does not poll or refetch on app focus.
New publications appear in the badge after the next application launch.

All news requests use `credentials: include`; read state is never persisted in
mobile application storage.

The feed query caches loaded pages and refreshes them when the News screen
receives focus. The badge has its own launch-scoped query.
Marking an article read is a mutation with an optimistic cache update and
rollback if the backend request fails.

The detail screen shows the category, publication date, title and full article
content in a vertically scrollable view. Dates in the feed and detail screen
do not include a time.

## UI

Shared: `ScreenHeader`, `TravelStateCard`.

When the feed cannot load and no cached articles are available, show the same
centered white state card as flight search: travel icon, error title, connection
message and Retry action. The feed background and global bottom connection
banner remain visible. Cached articles remain accessible after refresh errors.

The illustrated background uses a softened 72% image opacity to keep text and
news cards prominent, matching the light treatment on Profile.

API failures use the shared [error-message catalog](../api-errors.md) in the
existing error UI, preserving backend machine codes for specific guidance.
