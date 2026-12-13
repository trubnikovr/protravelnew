# AdminTourBookingsApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**adminTourBookingsAddTraveler**](AdminTourBookingsApi.md#admintourbookingsaddtraveler) | **POST** /api/v1/dashboard/tour-bookings/{id}/travelers | Add traveler details to a booking |
| [**adminTourBookingsChangeStatus**](AdminTourBookingsApi.md#admintourbookingschangestatus) | **PATCH** /api/v1/dashboard/tour-bookings/{id}/status | Change tour booking status |
| [**adminTourBookingsCreate**](AdminTourBookingsApi.md#admintourbookingscreate) | **POST** /api/v1/dashboard/tour-bookings | Create a tour booking |
| [**adminTourBookingsDeleteDocument**](AdminTourBookingsApi.md#admintourbookingsdeletedocument) | **DELETE** /api/v1/dashboard/tour-bookings/{bookingId}/documents/{documentId} | Delete a tour booking document |
| [**adminTourBookingsDownloadDocument**](AdminTourBookingsApi.md#admintourbookingsdownloaddocument) | **GET** /api/v1/dashboard/tour-bookings/{bookingId}/documents/{documentId}/download | Download a private tour booking document |
| [**adminTourBookingsGet**](AdminTourBookingsApi.md#admintourbookingsget) | **GET** /api/v1/dashboard/tour-bookings/{id} | Get a tour booking |
| [**adminTourBookingsList**](AdminTourBookingsApi.md#admintourbookingslist) | **GET** /api/v1/dashboard/tour-bookings | List tour bookings |
| [**adminTourBookingsUpdateTraveler**](AdminTourBookingsApi.md#admintourbookingsupdatetraveler) | **PATCH** /api/v1/dashboard/tour-bookings/{id}/travelers/{travelerId} | Edit traveler details in a booking |
| [**adminTourBookingsUploadDocument**](AdminTourBookingsApi.md#admintourbookingsuploaddocument) | **POST** /api/v1/dashboard/tour-bookings/{id}/documents | Upload a private document to a tour booking |



## adminTourBookingsAddTraveler

> AdminTourBookingsCreate201Response adminTourBookingsAddTraveler(id, bookingTravelerRequestDto, acceptLanguage)

Add traveler details to a booking

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsAddTravelerRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    id: id_example,
    // BookingTravelerRequestDto
    bookingTravelerRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsAddTravelerRequest;

  try {
    const data = await api.adminTourBookingsAddTraveler(body);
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
| **id** | `string` |  | [Defaults to `undefined`] |
| **bookingTravelerRequestDto** | [BookingTravelerRequestDto](BookingTravelerRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsCreate201Response**](AdminTourBookingsCreate201Response.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **201** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## adminTourBookingsChangeStatus

> AdminTourBookingsCreate201Response adminTourBookingsChangeStatus(id, updateTourBookingStatusRequestDto, acceptLanguage)

Change tour booking status

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsChangeStatusRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    id: id_example,
    // UpdateTourBookingStatusRequestDto
    updateTourBookingStatusRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsChangeStatusRequest;

  try {
    const data = await api.adminTourBookingsChangeStatus(body);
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
| **id** | `string` |  | [Defaults to `undefined`] |
| **updateTourBookingStatusRequestDto** | [UpdateTourBookingStatusRequestDto](UpdateTourBookingStatusRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsCreate201Response**](AdminTourBookingsCreate201Response.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## adminTourBookingsCreate

> AdminTourBookingsCreate201Response adminTourBookingsCreate(createTourBookingRequestDto, acceptLanguage)

Create a tour booking

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsCreateRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // CreateTourBookingRequestDto
    createTourBookingRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsCreateRequest;

  try {
    const data = await api.adminTourBookingsCreate(body);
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
| **createTourBookingRequestDto** | [CreateTourBookingRequestDto](CreateTourBookingRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsCreate201Response**](AdminTourBookingsCreate201Response.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **201** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## adminTourBookingsDeleteDocument

> adminTourBookingsDeleteDocument(bookingId, documentId, acceptLanguage)

Delete a tour booking document

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsDeleteDocumentRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    bookingId: bookingId_example,
    // string
    documentId: documentId_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsDeleteDocumentRequest;

  try {
    const data = await api.adminTourBookingsDeleteDocument(body);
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
| **bookingId** | `string` |  | [Defaults to `undefined`] |
| **documentId** | `string` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

`void` (Empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## adminTourBookingsDownloadDocument

> Blob adminTourBookingsDownloadDocument(bookingId, documentId, acceptLanguage)

Download a private tour booking document

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsDownloadDocumentRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    bookingId: bookingId_example,
    // string
    documentId: documentId_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsDownloadDocumentRequest;

  try {
    const data = await api.adminTourBookingsDownloadDocument(body);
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
| **bookingId** | `string` |  | [Defaults to `undefined`] |
| **documentId** | `string` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

**Blob**

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/octet-stream`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## adminTourBookingsGet

> AdminTourBookingsCreate201Response adminTourBookingsGet(id, acceptLanguage)

Get a tour booking

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsGetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    id: id_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsGetRequest;

  try {
    const data = await api.adminTourBookingsGet(body);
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
| **id** | `string` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsCreate201Response**](AdminTourBookingsCreate201Response.md)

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


## adminTourBookingsList

> AdminTourBookingsList200Response adminTourBookingsList(page, limit, sortBy, sortDirection, onlyNew, search, status, acceptLanguage)

List tour bookings

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsListRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // number (optional)
    page: 8.14,
    // number (optional)
    limit: 8.14,
    // string (optional)
    sortBy: sortBy_example,
    // 'asc' | 'desc' (optional)
    sortDirection: sortDirection_example,
    // boolean | Only bookings not yet viewed by an administrator (optional)
    onlyNew: true,
    // string (optional)
    search: search_example,
    // 'pending' | 'confirmed' | 'awaiting_payment' | 'paid' | 'completed' | 'cancelled' (optional)
    status: status_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsListRequest;

  try {
    const data = await api.adminTourBookingsList(body);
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
| **page** | `number` |  | [Optional] [Defaults to `1`] |
| **limit** | `number` |  | [Optional] [Defaults to `20`] |
| **sortBy** | `string` |  | [Optional] [Defaults to `&#39;createdAt&#39;`] |
| **sortDirection** | `asc`, `desc` |  | [Optional] [Defaults to `&#39;desc&#39;`] [Enum: asc, desc] |
| **onlyNew** | `boolean` | Only bookings not yet viewed by an administrator | [Optional] [Defaults to `undefined`] |
| **search** | `string` |  | [Optional] [Defaults to `undefined`] |
| **status** | `pending`, `confirmed`, `awaiting_payment`, `paid`, `completed`, `cancelled` |  | [Optional] [Defaults to `undefined`] [Enum: pending, confirmed, awaiting_payment, paid, completed, cancelled] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsList200Response**](AdminTourBookingsList200Response.md)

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


## adminTourBookingsUpdateTraveler

> AdminTourBookingsCreate201Response adminTourBookingsUpdateTraveler(id, travelerId, bookingTravelerRequestDto, acceptLanguage)

Edit traveler details in a booking

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsUpdateTravelerRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    id: id_example,
    // string
    travelerId: travelerId_example,
    // BookingTravelerRequestDto
    bookingTravelerRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsUpdateTravelerRequest;

  try {
    const data = await api.adminTourBookingsUpdateTraveler(body);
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
| **id** | `string` |  | [Defaults to `undefined`] |
| **travelerId** | `string` |  | [Defaults to `undefined`] |
| **bookingTravelerRequestDto** | [BookingTravelerRequestDto](BookingTravelerRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsCreate201Response**](AdminTourBookingsCreate201Response.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## adminTourBookingsUploadDocument

> AdminTourBookingsUploadDocument201Response adminTourBookingsUploadDocument(id, file, acceptLanguage)

Upload a private document to a tour booking

### Example

```ts
import {
  Configuration,
  AdminTourBookingsApi,
} from '';
import type { AdminTourBookingsUploadDocumentRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTourBookingsApi(config);

  const body = {
    // string
    id: id_example,
    // Blob
    file: BINARY_DATA_HERE,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTourBookingsUploadDocumentRequest;

  try {
    const data = await api.adminTourBookingsUploadDocument(body);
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
| **id** | `string` |  | [Defaults to `undefined`] |
| **file** | `Blob` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTourBookingsUploadDocument201Response**](AdminTourBookingsUploadDocument201Response.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

- **Content-Type**: `multipart/form-data`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **201** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

