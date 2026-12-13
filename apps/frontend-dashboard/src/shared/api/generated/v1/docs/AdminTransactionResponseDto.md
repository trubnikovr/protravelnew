
# AdminTransactionResponseDto


## Properties

Name | Type
------------ | -------------
`id` | string
`customerId` | string
`payableType` | string
`payableId` | string
`status` | string
`totalAmount` | string
`currency` | string
`provider` | string
`providerPaymentId` | string
`paymentMethod` | string
`paidAt` | Date
`createdAt` | Date
`failureCode` | string
`fulfillmentProcessedAt` | Date
`fulfillmentAttempts` | number

## Example

```typescript
import type { AdminTransactionResponseDto } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "customerId": null,
  "payableType": null,
  "payableId": null,
  "status": null,
  "totalAmount": null,
  "currency": null,
  "provider": null,
  "providerPaymentId": null,
  "paymentMethod": null,
  "paidAt": null,
  "createdAt": null,
  "failureCode": null,
  "fulfillmentProcessedAt": null,
  "fulfillmentAttempts": null,
} satisfies AdminTransactionResponseDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminTransactionResponseDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


