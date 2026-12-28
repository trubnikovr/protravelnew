
# NewsUnreadStatusResponseDto


## Properties

Name | Type
------------ | -------------
`hasUnread` | boolean
`unreadCount` | number
`systemMessages` | [Array&lt;SystemMessageResponseDto&gt;](SystemMessageResponseDto.md)

## Example

```typescript
import type { NewsUnreadStatusResponseDto } from ''

// TODO: Update the object below with actual values
const example = {
  "hasUnread": null,
  "unreadCount": 2,
  "systemMessages": null,
} satisfies NewsUnreadStatusResponseDto

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as NewsUnreadStatusResponseDto
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


