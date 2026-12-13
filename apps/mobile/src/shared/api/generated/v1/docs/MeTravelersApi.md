# MeTravelersApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**customerTravelersAddDocument**](MeTravelersApi.md#customertravelersadddocument) | **POST** /api/v1/me/travelers/{travelerId}/documents | Add encrypted document to own traveler |
| [**customerTravelersAddDocumentWithDetails**](MeTravelersApi.md#customertravelersadddocumentwithdetails) | **POST** /api/v1/me/travelers/{travelerId}/with-document | Update an owned traveler and add a document together |
| [**customerTravelersCreate**](MeTravelersApi.md#customertravelerscreate) | **POST** /api/v1/me/travelers | Add current customer or a family traveler |
| [**customerTravelersCreateWithDocument**](MeTravelersApi.md#customertravelerscreatewithdocument) | **POST** /api/v1/me/travelers/with-document | Create an owned traveler and document together |
| [**customerTravelersDelete**](MeTravelersApi.md#customertravelersdelete) | **DELETE** /api/v1/me/travelers/{travelerId} | Delete own traveler and documents |
| [**customerTravelersGetById**](MeTravelersApi.md#customertravelersgetbyid) | **GET** /api/v1/me/travelers/{travelerId} | Get one owned traveler and their documents |
| [**customerTravelersList**](MeTravelersApi.md#customertravelerslist) | **GET** /api/v1/me/travelers | List current customer and family travelers |
| [**customerTravelersUpdate**](MeTravelersApi.md#customertravelersupdate) | **PATCH** /api/v1/me/travelers/{travelerId} | Update own traveler |
| [**customerTravelersUpdateWithDocument**](MeTravelersApi.md#customertravelersupdatewithdocument) | **PATCH** /api/v1/me/travelers/{travelerId}/documents/{documentId} | Update an owned traveler and document together |



## customerTravelersAddDocument

> CustomerTravelersCreate201Response customerTravelersAddDocument(travelerId, createTravelerDocumentRequestDto, acceptLanguage)

Add encrypted document to own traveler

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersAddDocumentRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // string
    travelerId: travelerId_example,
    // CreateTravelerDocumentRequestDto
    createTravelerDocumentRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersAddDocumentRequest;

  try {
    const data = await api.customerTravelersAddDocument(body);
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
| **travelerId** | `string` |  | [Defaults to `undefined`] |
| **createTravelerDocumentRequestDto** | [CreateTravelerDocumentRequestDto](CreateTravelerDocumentRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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


## customerTravelersAddDocumentWithDetails

> CustomerTravelersCreate201Response customerTravelersAddDocumentWithDetails(travelerId, addTravelerDocumentWithDetailsRequestDto, acceptLanguage)

Update an owned traveler and add a document together

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersAddDocumentWithDetailsRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // string
    travelerId: travelerId_example,
    // AddTravelerDocumentWithDetailsRequestDto
    addTravelerDocumentWithDetailsRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersAddDocumentWithDetailsRequest;

  try {
    const data = await api.customerTravelersAddDocumentWithDetails(body);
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
| **travelerId** | `string` |  | [Defaults to `undefined`] |
| **addTravelerDocumentWithDetailsRequestDto** | [AddTravelerDocumentWithDetailsRequestDto](AddTravelerDocumentWithDetailsRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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


## customerTravelersCreate

> CustomerTravelersCreate201Response customerTravelersCreate(createTravelerRequestDto, acceptLanguage)

Add current customer or a family traveler

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersCreateRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // CreateTravelerRequestDto
    createTravelerRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersCreateRequest;

  try {
    const data = await api.customerTravelersCreate(body);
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
| **createTravelerRequestDto** | [CreateTravelerRequestDto](CreateTravelerRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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


## customerTravelersCreateWithDocument

> CustomerTravelersCreate201Response customerTravelersCreateWithDocument(createTravelerWithDocumentRequestDto, acceptLanguage)

Create an owned traveler and document together

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersCreateWithDocumentRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // CreateTravelerWithDocumentRequestDto
    createTravelerWithDocumentRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersCreateWithDocumentRequest;

  try {
    const data = await api.customerTravelersCreateWithDocument(body);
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
| **createTravelerWithDocumentRequestDto** | [CreateTravelerWithDocumentRequestDto](CreateTravelerWithDocumentRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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


## customerTravelersDelete

> customerTravelersDelete(travelerId, acceptLanguage)

Delete own traveler and documents

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersDeleteRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // string
    travelerId: travelerId_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersDeleteRequest;

  try {
    const data = await api.customerTravelersDelete(body);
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
| **travelerId** | `string` |  | [Defaults to `undefined`] |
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


## customerTravelersGetById

> CustomerTravelersCreate201Response customerTravelersGetById(travelerId, acceptLanguage)

Get one owned traveler and their documents

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersGetByIdRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // string
    travelerId: travelerId_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersGetByIdRequest;

  try {
    const data = await api.customerTravelersGetById(body);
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
| **travelerId** | `string` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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


## customerTravelersList

> CustomerTravelersList200Response customerTravelersList(page, limit, sortBy, sortDirection, acceptLanguage)

List current customer and family travelers

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersListRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // number (optional)
    page: 8.14,
    // number (optional)
    limit: 8.14,
    // 'createdAt' | 'updatedAt' | 'firstName' | 'lastName' (optional)
    sortBy: sortBy_example,
    // 'asc' | 'desc' (optional)
    sortDirection: sortDirection_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersListRequest;

  try {
    const data = await api.customerTravelersList(body);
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
| **sortBy** | `createdAt`, `updatedAt`, `firstName`, `lastName` |  | [Optional] [Defaults to `&#39;createdAt&#39;`] [Enum: createdAt, updatedAt, firstName, lastName] |
| **sortDirection** | `asc`, `desc` |  | [Optional] [Defaults to `&#39;desc&#39;`] [Enum: asc, desc] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersList200Response**](CustomerTravelersList200Response.md)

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


## customerTravelersUpdate

> CustomerTravelersCreate201Response customerTravelersUpdate(travelerId, updateTravelerRequestDto, acceptLanguage)

Update own traveler

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersUpdateRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // string
    travelerId: travelerId_example,
    // UpdateTravelerRequestDto
    updateTravelerRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersUpdateRequest;

  try {
    const data = await api.customerTravelersUpdate(body);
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
| **travelerId** | `string` |  | [Defaults to `undefined`] |
| **updateTravelerRequestDto** | [UpdateTravelerRequestDto](UpdateTravelerRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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


## customerTravelersUpdateWithDocument

> CustomerTravelersCreate201Response customerTravelersUpdateWithDocument(travelerId, documentId, updateTravelerWithDocumentRequestDto, acceptLanguage)

Update an owned traveler and document together

### Example

```ts
import {
  Configuration,
  MeTravelersApi,
} from '';
import type { CustomerTravelersUpdateWithDocumentRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeTravelersApi(config);

  const body = {
    // string
    travelerId: travelerId_example,
    // string
    documentId: documentId_example,
    // UpdateTravelerWithDocumentRequestDto
    updateTravelerWithDocumentRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerTravelersUpdateWithDocumentRequest;

  try {
    const data = await api.customerTravelersUpdateWithDocument(body);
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
| **travelerId** | `string` |  | [Defaults to `undefined`] |
| **documentId** | `string` |  | [Defaults to `undefined`] |
| **updateTravelerWithDocumentRequestDto** | [UpdateTravelerWithDocumentRequestDto](UpdateTravelerWithDocumentRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerTravelersCreate201Response**](CustomerTravelersCreate201Response.md)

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

