# AdminTtbookingExchangesApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**adminTtbookingExchangesGet**](AdminTtbookingExchangesApi.md#adminttbookingexchangesget) | **GET** /api/v1/dashboard/ttbooking-exchanges/{id} |  |
| [**adminTtbookingExchangesList**](AdminTtbookingExchangesApi.md#adminttbookingexchangeslist) | **GET** /api/v1/dashboard/ttbooking-exchanges |  |



## adminTtbookingExchangesGet

> AdminTtbookingExchangesGet200Response adminTtbookingExchangesGet(id, acceptLanguage)



### Example

```ts
import {
  Configuration,
  AdminTtbookingExchangesApi,
} from '';
import type { AdminTtbookingExchangesGetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTtbookingExchangesApi(config);

  const body = {
    // string
    id: id_example,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTtbookingExchangesGetRequest;

  try {
    const data = await api.adminTtbookingExchangesGet(body);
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

[**AdminTtbookingExchangesGet200Response**](AdminTtbookingExchangesGet200Response.md)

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


## adminTtbookingExchangesList

> AdminTtbookingExchangesList200Response adminTtbookingExchangesList(date, page, acceptLanguage)



### Example

```ts
import {
  Configuration,
  AdminTtbookingExchangesApi,
} from '';
import type { AdminTtbookingExchangesListRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminTtbookingExchangesApi(config);

  const body = {
    // string | UTC calendar day (optional)
    date: 2026-12-11,
    // number (optional)
    page: 8.14,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminTtbookingExchangesListRequest;

  try {
    const data = await api.adminTtbookingExchangesList(body);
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
| **date** | `string` | UTC calendar day | [Optional] [Defaults to `undefined`] |
| **page** | `number` |  | [Optional] [Defaults to `1`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminTtbookingExchangesList200Response**](AdminTtbookingExchangesList200Response.md)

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

