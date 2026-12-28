# AdminBookingAuditApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**adminBookingAuditList**](AdminBookingAuditApi.md#adminbookingauditlist) | **GET** /api/v1/dashboard/booking-audit | List booking audit events |



## adminBookingAuditList

> AdminBookingAuditList200Response adminBookingAuditList(entityType, entityId, actorId, requestId, days, page, limit, acceptLanguage)

List booking audit events

### Example

```ts
import {
  Configuration,
  AdminBookingAuditApi,
} from '';
import type { AdminBookingAuditListRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminBookingAuditApi(config);

  const body = {
    // 'flight_order' | 'flight_offer' | 'tour_booking' | 'tour' (optional)
    entityType: entityType_example,
    // string (optional)
    entityId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
    // string (optional)
    actorId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
    // string (optional)
    requestId: requestId_example,
    // number (optional)
    days: 8.14,
    // number (optional)
    page: 8.14,
    // number (optional)
    limit: 8.14,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminBookingAuditListRequest;

  try {
    const data = await api.adminBookingAuditList(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **entityType** | `flight_order`, `flight_offer`, `tour_booking`, `tour` |  | [Optional] [Defaults to `undefined`] [Enum: flight_order, flight_offer, tour_booking, tour] |
| **entityId** | `string` |  | [Optional] [Defaults to `undefined`] |
| **actorId** | `string` |  | [Optional] [Defaults to `undefined`] |
| **requestId** | `string` |  | [Optional] [Defaults to `undefined`] |
| **days** | `number` |  | [Optional] [Defaults to `30`] |
| **page** | `number` |  | [Optional] [Defaults to `1`] |
| **limit** | `number` |  | [Optional] [Defaults to `50`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminBookingAuditList200Response**](AdminBookingAuditList200Response.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

