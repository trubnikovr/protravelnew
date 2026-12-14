# MobileAppConfigApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**mobileAppConfigCompanyAbout**](MobileAppConfigApi.md#mobileappconfigcompanyabout) | **GET** /api/v1/app-config/company-about | Get public company information |
| [**mobileAppConfigGet**](MobileAppConfigApi.md#mobileappconfigget) | **GET** /api/v1/app-config | Get mobile availability and update policy |



## mobileAppConfigCompanyAbout

> MobileAppConfigCompanyAbout200Response mobileAppConfigCompanyAbout(acceptLanguage)

Get public company information

### Example

```ts
import {
  Configuration,
  MobileAppConfigApi,
} from '';
import type { MobileAppConfigCompanyAboutRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new MobileAppConfigApi();

  const body = {
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies MobileAppConfigCompanyAboutRequest;

  try {
    const data = await api.mobileAppConfigCompanyAbout(body);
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
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**MobileAppConfigCompanyAbout200Response**](MobileAppConfigCompanyAbout200Response.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## mobileAppConfigGet

> MobileAppConfigGet200Response mobileAppConfigGet(platform, version, acceptLanguage)

Get mobile availability and update policy

### Example

```ts
import {
  Configuration,
  MobileAppConfigApi,
} from '';
import type { MobileAppConfigGetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new MobileAppConfigApi();

  const body = {
    // 'android' | 'ios'
    platform: platform_example,
    // string
    version: 1.0.0,
    // 'ru' | 'uz' | 'en' | Response language. Defaults to ru. (optional)
    acceptLanguage: acceptLanguage_example,
  } satisfies MobileAppConfigGetRequest;

  try {
    const data = await api.mobileAppConfigGet(body);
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
| **platform** | `android`, `ios` |  | [Defaults to `undefined`] [Enum: android, ios] |
| **version** | `string` |  | [Defaults to `undefined`] |
| **acceptLanguage** | `ru`, `uz`, `en` | Response language. Defaults to ru. | [Optional] [Defaults to `&#39;ru&#39;`] [Enum: ru, uz, en] |

### Return type

[**MobileAppConfigGet200Response**](MobileAppConfigGet200Response.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

