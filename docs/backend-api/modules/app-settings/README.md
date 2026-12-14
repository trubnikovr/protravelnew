# Application settings

The super-admin owns `GET` and `PUT /api/v1/dashboard/settings`. Settings are stored
as one PostgreSQL record, read on demand across backend replicas, and include
the TTBooking `customer` contact, mobile availability, minimum/current app
versions and platform store URLs. The database record provides the TTBooking
contact name and phone; the customer email comes
from the buyer's profile. The legacy email setting remains in the API for
compatibility but is not used for booking. When no record exists, the
contact fields are empty and booking validation reports that configuration is
required. TTBooking contact details do not belong in environment files.

The public mobile endpoint `GET /api/v1/app-config` compares the installed
version with the configured minimum and current versions. A version below the
minimum requires an update; a version below current receives a dismissible
recommendation. When the settings row is missing or both version fields are
blank, the endpoint reports `isConfigured: false` and mobile continues normally.
Setting `mobileEnabled` to false keeps the endpoint available but tells the
mobile app to show the maintenance screen. The app checks at launch and when it
returns to the foreground. Store URLs are configured separately for iOS and
Android.

The super-admin can edit `companyAbout` (plain text, up to 10,000 characters).
`GET /api/v1/app-config/company-about` exposes only this public text to the
mobile profile. An empty value means no company information has been entered.
Older admin clients may omit the field on save without overwriting it.
