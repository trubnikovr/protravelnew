# Profile

## Source

PDF pages 42 and 54–64.

## Routes

- Bottom tab: `Profile`.
- Profile stack: `ProfileOverview`.
- Profile stack: `EditProfile`.
- Profile stack: `Settings`.
- Profile stack: `CompanyAbout`.
- Profile stack: `Travelers`.
- Profile stack: `Documents`.
- Profile stack: `AddTraveler`.
- Profile stack: `TravelerDetails`.
- Profile stack: `Bookings`.
- Profile stack: `FlightBookings`.

For a guest, the Profile tab renders the customer authorization stack instead
of profile routes. A successful phone/SMS login replaces it with
`ProfileOverview`; logout returns the same tab to phone login.

## Implemented

- profile overview with contact details and account menu;
- overview has no screen header, avatar badge or displayed customer name;
- edit account details without a circular avatar; the form is vertically centered;
- currency and time-zone settings;
- personal travelers list with add, tap-to-edit cards, and swipe-to-delete with confirmation;
- traveler list loading state uses animated card skeletons;
- separate documents list showing each document and its traveler; tapping opens the selected document for editing, while swiping left offers deletion with confirmation. The API verifies document ownership for the authenticated customer;
- traveler details with encrypted passport/document data management;
- traveler document dates are selected with a calendar; issuing country is chosen from the searchable country list; the masked number is shown in the editable field and clears on focus, while an empty value preserves the stored number; traveler and document forms live under `src/components/forms/`;
- flight and tour checkout reuse the traveler and document fields in a combined form;
- calendar headers allow direct selection of both month and year;
- document type uses the shared two-column segmented radio group without a visible label;
- add-traveller form with personal and contact data; citizenship is read from the traveler's documents;
- traveler gender uses a two-option segmented radio group without a visible label;
- separate shortcuts to flight orders and tour bookings;
- “О компании” loads the current public text configured by the super-admin;
  loading, empty and retry states are shown when needed;
- flight bookings without a provider management token display a support message;
- logout action.

The overview contact details, account menu beginning with “Изменить данные”
and logout action are grouped vertically in the center of the available screen
above the bottom navigation. Content remains scrollable on smaller screens.

The Profile tab uses a light airport travel illustration behind both the guest
phone-login card and the authenticated profile overview, matching the Flights
screen art direction. The phone-login screen keeps request and validation logic
in its screen component while `PhoneLoginView` owns the layout. The form sits
in a centered surface card so its description, field, action and terms share
the same alignment. Profile forms, travellers and bookings retain their
standard backgrounds.

## Actions

- Profile menu items open their typed root-stack screens.
- “Авиабилеты” opens `FlightBookings`; “Брони туров” opens `Bookings` inside
  the authenticated Profile stack.
- “Персональные данные” opens the traveler list. Each traveler can be edited,
  removed, and given encrypted document records.
- Traveler deletion is available from the details screen header. Document rows
  open on tap and delete by swipe after confirmation.
- “Добавить человека” opens `AddTraveler`.
- Save actions persist through the backend and return to the previous screen.
- First name and last name are required when the customer saves profile data.
- Customer photo uploads are not used. The overview shows phone and email
  without an avatar or customer name. Names remain editable in account details.

All form colors, typography and controls must reuse the shared theme and UI
before introducing profile-specific components.

## UI

Shared: `ScreenHeader`, `PrimaryButton`, `AppTextField`.

Feature-owned: `TravelerCard`.

In development (`__DEV__`), AddTraveler starts with editable sample data
from `features/profile/data/traveler.mock.json`, including when opened from
tour booking. Production keeps the empty form. Citizenship is read from the
traveler's saved documents.
Prefilling does not save anything until the user submits the form.

API failures use the shared [error-message catalog](../api-errors.md) in the
existing error UI, preserving backend machine codes for specific guidance.
