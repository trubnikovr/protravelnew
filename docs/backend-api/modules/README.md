# Модули backend

Выберите владельца по задаче. Путь в колонке «Код» начинается от
`apps/backend-api/src/`; документация модуля дополняет общие правила из
[руководства разработчика](../development-guide.md).

| Задача | Код | Документация |
| --- | --- | --- |
| Поиск авиарейсов, предложения, фильтры, TTBooking search | `modules/flights` | [Поиск авиабилетов](flights/README.md) |
| Бронирование авиабилета, пассажиры, TTBooking booking | `modules/order-flight` | [Заказы авиабилетов](order-flight/README.md) |
| Каталог и карточка тура, выезды, цены | `modules/tours` | [Туры](tours/README.md) |
| Заказы туров, статусы, документы | `modules/order-tour` | [Бронирования туров](order-tour/README.md) |
| Оплата, счета, webhook, возвраты | `modules/payments` | [Платежи](payments/README.md) |
| SMS-вход клиента и токены | `modules/customer-auth` | [Авторизация клиентов](customer-auth/README.md) |
| Системные сообщения, новости, факты | `modules/content` | [Контент](content/README.md) |
| Настройки приложения и контакты TTBooking | `modules/app-settings` | [Настройки](app-settings/README.md) |
| Страны, города, аэропорты | `core/submodules/reference` | [Справочники](../core/reference/README.md) |
| Логи TTBooking, метрики, трассировка | `integrations/ttbooking`, `core/logging`, `core/observability` | [Наблюдаемость](../observability.md), [заказы авиабилетов](order-flight/README.md) |
| Путешественники и документы клиентов | `modules/customers/submodules/customer-travelers` | [Правила backend](../development-guide.md), [модель данных](../domain-modeling.md) |
| Администраторы, роли и права | `modules/admin`, `entrypoints/dashboard` | [Архитектура](../architecture.md), [авторизация dashboard](../../frontend-dashboard/authentication.md) |
| Очереди и уведомления | `core/submodules/notifications` | [Карта событий](../events.md), [правила backend](../development-guide.md) |

Для модулей без отдельного документа используйте общие правила и исходный код
владельца; не подменяйте реализованное поведение техническим заданием. При
добавлении документа положите его в папку владельца и добавьте ссылку сюда.
Общий API-контракт и межмодульные изменения документируются вместе с каждым
затронутым владельцем.
