
# AdminSettingsDto


## Properties

Name | Type
------------ | -------------
`companyAbout` | string
`mobileEnabled` | boolean
`mobileMinimumVersion` | string
`mobileCurrentVersion` | string
`mobileAndroidStoreUrl` | string
`mobileIosStoreUrl` | string
`ttbookingCustomerName` | string
`ttbookingCustomerEmail` | string
`ttbookingCustomerCountryCode` | string
`ttbookingCustomerAreaCode` | string
`ttbookingCustomerPhoneNumber` | string

## Example

```typescript
import type { AdminSettingsDto } from ''

// TODO: Update the object below with actual values
const example = {
  "companyAbout": null,
  "mobileEnabled": null,
  "mobileMinimumVersion": 1.0.0,
  "mobileCurrentVersion": 1.2.0,
  "mobileAndroidStoreUrl": https://play.google.com/store/apps/details?id=com.caravantur,
  "mobileIosStoreUrl": https://apps.apple.com/app/id0000000000,
  "ttbookingCustomerName": null,
  "ttbookingCustomerEmail": null,
  "ttbookingCustomerCountryCode": null,
  "ttbookingCustomerAreaCode": null,
  "ttbookingCustomerPhoneNumber": null,
} satisfies AdminSettingsDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminSettingsDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


