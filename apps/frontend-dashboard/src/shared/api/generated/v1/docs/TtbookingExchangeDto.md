
# TtbookingExchangeDto


## Properties

Name | Type
------------ | -------------
`id` | string
`createdAt` | Date
`requestId` | string
`command` | string
`state` | string
`httpStatus` | number
`durationMs` | number

## Example

```typescript
import type { TtbookingExchangeDto } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "createdAt": null,
  "requestId": null,
  "command": null,
  "state": null,
  "httpStatus": null,
  "durationMs": null,
} satisfies TtbookingExchangeDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as TtbookingExchangeDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


