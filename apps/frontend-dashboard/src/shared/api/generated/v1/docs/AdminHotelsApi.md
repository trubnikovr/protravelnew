# AdminHotelsApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**adminHotelsCreate**](AdminHotelsApi.md#adminhotelscreate) | **POST** /api/v1/dashboard/hotels | Create a hotel |
| [**adminHotelsList**](AdminHotelsApi.md#adminhotelslist) | **GET** /api/v1/dashboard/hotels | Search hotels for tour administration |



## adminHotelsCreate

> AdminHotelsCreate201Response adminHotelsCreate(createHotelRequestDto, acceptLanguage)

Create a hotel

### Example

```ts
import {
  Configuration,
  AdminHotelsApi,
} from '';
import type { AdminHotelsCreateRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminHotelsApi(config);

  const body = {
    // CreateHotelRequestDto
    createHotelRequestDto: ...,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminHotelsCreateRequest;

  try {
    const data = await api.adminHotelsCreate(body);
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
| **createHotelRequestDto** | [CreateHotelRequestDto](CreateHotelRequestDto.md) |  | |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminHotelsCreate201Response**](AdminHotelsCreate201Response.md)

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


## adminHotelsList

> AdminHotelsList200Response adminHotelsList(q, cityId, acceptLanguage)

Search hotels for tour administration

### Example

```ts
import {
  Configuration,
  AdminHotelsApi,
} from '';
import type { AdminHotelsListRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const config = new Configuration({ 
    // Configure HTTP bearer authorization: bearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new AdminHotelsApi(config);

  const body = {
    // string (optional)
    q: q_example,
    // string (optional)
    cityId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies AdminHotelsListRequest;

  try {
    const data = await api.adminHotelsList(body);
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
| **q** | `string` |  | [Optional] [Defaults to `undefined`] |
| **cityId** | `string` |  | [Optional] [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**AdminHotelsList200Response**](AdminHotelsList200Response.md)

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

