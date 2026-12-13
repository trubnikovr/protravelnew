
# TodayOrdersResponseDto


## Properties

Name | Type
------------ | -------------
`flightOrders` | number
`tourOrders` | number
`paid` | [Array&lt;TodayPaymentsResponseDto&gt;](TodayPaymentsResponseDto.md)
`timeZone` | string

## Example

```typescript
import type { TodayOrdersResponseDto } from ''

// TODO: Update the object below with actual values
const example = {
  "flightOrders": null,
  "tourOrders": null,
  "paid": null,
  "timeZone": null,
} satisfies TodayOrdersResponseDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as TodayOrdersResponseDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


