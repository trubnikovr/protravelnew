
# AdminFlightOrderResponseDto


## Properties

Name | Type
------------ | -------------
`id` | string
`customerId` | string
`status` | string
`customerName` | string
`customerEmail` | string
`customerPhone` | string
`carrier` | string
`route` | string
`departure` | string
`totalAmount` | string
`currency` | string
`createdAt` | Date
`recordLocator` | string
`bookingExpiresAt` | Date
`ticketIssueStatus` | string
`ticketNumbers` | Array&lt;string&gt;
`providerManagementAvailable` | boolean
`isNew` | boolean

## Example

```typescript
import type { AdminFlightOrderResponseDto } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "customerId": null,
  "status": null,
  "customerName": null,
  "customerEmail": null,
  "customerPhone": null,
  "carrier": null,
  "route": null,
  "departure": null,
  "totalAmount": null,
  "currency": null,
  "createdAt": null,
  "recordLocator": null,
  "bookingExpiresAt": null,
  "ticketIssueStatus": null,
  "ticketNumbers": null,
  "providerManagementAvailable": null,
  "isNew": null,
} satisfies AdminFlightOrderResponseDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminFlightOrderResponseDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


