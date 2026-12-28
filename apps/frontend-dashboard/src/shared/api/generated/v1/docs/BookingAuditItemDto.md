
# BookingAuditItemDto


## Properties

Name | Type
------------ | -------------
`id` | string
`eventType` | string
`entityType` | string
`entityId` | string
`relatedEntityType` | string
`relatedEntityId` | string
`actorType` | string
`actorId` | string
`provider` | string
`resultCode` | string
`durationMs` | number
`previousStatus` | string
`newStatus` | string
`requestId` | string
`occurredAt` | Date

## Example

```typescript
import type { BookingAuditItemDto } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "eventType": null,
  "entityType": null,
  "entityId": null,
  "relatedEntityType": null,
  "relatedEntityId": null,
  "actorType": null,
  "actorId": null,
  "provider": null,
  "resultCode": null,
  "durationMs": null,
  "previousStatus": null,
  "newStatus": null,
  "requestId": null,
  "occurredAt": null,
} satisfies BookingAuditItemDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as BookingAuditItemDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


