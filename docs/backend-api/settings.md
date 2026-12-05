# Application settings

The super-admin owns `GET` and `PUT /api/v1/admin/settings`. Settings are stored
as one PostgreSQL record, read on demand across backend replicas, and include
the TTBooking `customer` contact and a mobile availability setting. Until the
first save, TTBooking contact defaults come from `TTBOOKING_CUSTOMER_*`
environment variables; environment changes do not override a saved record.

The availability field is currently stored only. Enforcement is pending a
decision about which mobile requests must remain available. Do not treat the
setting as a maintenance-mode switch until enforcement is implemented.
