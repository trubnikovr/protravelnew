# MeDocumentsApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**customerDocumentsDelete**](MeDocumentsApi.md#customerdocumentsdelete) | **DELETE** /api/v1/me/documents/{documentId} | Delete one owned traveler document |
| [**customerDocumentsGetById**](MeDocumentsApi.md#customerdocumentsgetbyid) | **GET** /api/v1/me/documents/{documentId} | Get one owned traveler document |
| [**customerDocumentsUpdate**](MeDocumentsApi.md#customerdocumentsupdate) | **PATCH** /api/v1/me/documents/{documentId} | Update one owned traveler document |



## customerDocumentsDelete

> customerDocumentsDelete(documentId, acceptLanguage)

Delete one owned traveler document

### Example

```ts
import {
  Configuration,
  MeDocumentsApi,
} from '';
import type { CustomerDocumentsDeleteRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeDocumentsApi(config);

  const body = {
    // string
    documentId: documentId_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerDocumentsDeleteRequest;

  try {
    const data = await api.customerDocumentsDelete(body);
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


## customerDocumentsGetById

> CustomerDocumentsGetById200Response customerDocumentsGetById(documentId, acceptLanguage)

Get one owned traveler document

### Example

```ts
import {
  Configuration,
  MeDocumentsApi,
} from '';
import type { CustomerDocumentsGetByIdRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeDocumentsApi(config);

  const body = {
    // string
    documentId: documentId_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerDocumentsGetByIdRequest;

  try {
    const data = await api.customerDocumentsGetById(body);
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
| **documentId** | `string` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**CustomerDocumentsGetById200Response**](CustomerDocumentsGetById200Response.md)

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


## customerDocumentsUpdate

> CustomerTravelersCreate201Response customerDocumentsUpdate(documentId, updateTravelerDocumentRequestDto, acceptLanguage)

Update one owned traveler document

### Example

```ts
import {
  Configuration,
  MeDocumentsApi,
} from '';
import type { CustomerDocumentsUpdateRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new MeDocumentsApi(config);

  const body = {
    // string
    documentId: documentId_example,
    // UpdateTravelerDocumentRequestDto
    updateTravelerDocumentRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies CustomerDocumentsUpdateRequest;

  try {
    const data = await api.customerDocumentsUpdate(body);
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
| **documentId** | `string` |  | [Defaults to `undefined`] |
| **updateTravelerDocumentRequestDto** | [UpdateTravelerDocumentRequestDto](UpdateTravelerDocumentRequestDto.md) |  | |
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

