
# HotelResponseDto


## Properties

Name | Type
------------ | -------------
`id` | string
`name` | string
`stars` | number
`cityId` | string
`cityName` | string
`countryName` | string

## Example

```typescript
import type { HotelResponseDto } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "name": null,
  "stars": null,
  "cityId": null,
  "cityName": null,
  "countryName": null,
} satisfies HotelResponseDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as HotelResponseDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


