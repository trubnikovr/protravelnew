# Mobile forms and screens

This document defines where React Native screens, forms and reusable form UI
belong. It applies to `apps/mobile/src`.

## Forms

Keep every form in one place, regardless of which screen opens it:

```text
src/components/forms/
  TravelerForm.tsx
  TravelerDocumentForm.tsx
  FlightSearchForm.tsx
src/shared/ui/forms/         # reusable controls used by forms
```

Use descriptive names that tell the reader which entity or task the form edits.
Keep one form per file. Add a subfolder below `forms/` only when a form grows
into multiple cohesive files, for example `forms/traveler/TravelerForm.tsx` and
`forms/traveler/useTravelerForm.ts`.

## Screens

Each navigable screen has one component in `src/features/<feature>/screens/`
named `<Name>Screen.tsx`. A screen owns route parameters, navigation, page layout and
composition of feature components. It may coordinate queries and mutations, but
field-by-field form markup, input formatting and form-specific UI state belong
in a form component from `src/components/forms/`.

Keep route names and parameters in `src/app/navigation/types.ts`, and register
routes in the navigator for the owning feature. A modal that is part of one
screen's task stays a feature component; make it a route only when it needs its
own navigation history or is linked from multiple flows.

Screens render the relevant loading, error, empty and content states. Use a
feature component for repeated or substantial state UI instead of growing the
screen into a large conditional tree. Update the matching document under
`docs/mobile/screens/` whenever a screen's route, state or action changes.

Write each field explicitly in JSX. Do not build a form by iterating over field
names and deriving labels, keyboard behavior or validation from strings. Explicit
fields make order, type, accessibility, conditional behavior and localization
clear during review.

## Shared form UI

Reusable form controls belong in `src/shared/ui/forms/`. Keep these controls
generic: they receive values and callbacks through props and do not import a
feature's API, model or screens. Existing general-purpose controls such as
`AppTextField` stay in `src/shared/ui/` and can be composed by form UI controls.
Reference country data is loaded through `shared/reference/useCountries` and
cached for one day; country selectors display localized names and save ISO codes.

Mutually exclusive form options such as gender use the shared
`SegmentedRadioGroup` from `src/shared/ui/forms/`. Put a visible label above the
control when needed; omit it for self-explanatory groups, while retaining an
`accessibilityLabel`. Render options side by side inside one outlined
segmented control; the selected option uses the primary fill and white text.
For longer option lists, use the control's `columns` prop to form a compact
grid.

## Ownership and dependencies

- Feature `screens` compose forms and feature UI; they do not reach into another
  feature's private files.
- `components/forms` is the single home for forms from every feature.
- `shared/ui/forms` contains reusable, feature-agnostic form controls.
- `model` owns server state, mutations, validation rules that are not purely
  presentational, and form/domain types shared across feature files.
- `api` owns transport calls and generated DTO serialization.
- `shared/ui` is product-agnostic and never imports from `features`.
- Every visible string uses `react-i18next`; visual values use theme tokens.

Before adding a shared control, check `docs/mobile/design-system.md`. Update that
inventory when a new component becomes shared.
