# Google Ads purchase conversion

This project already loads the GTM container ID stored in Admin > SEO Settings.
Paid Stripe checkout now uses a clean confirmation page. The signed, short-lived
HttpOnly checkout receipt supports guest checkout and a Stripe redirect without
putting Stripe identifiers in the confirmation URL. No schema change is needed.

## Configure GTM

1. Configure a GTM container ID in Admin > SEO Settings (GTM-XXXXXXX).
2. In Google Ads, create a Website > Purchase conversion action, Primary,
   count Every, use different values, and choose Google Tag Manager setup.
3. In GTM, create Data Layer Variables:
   - `ecommerce.transaction_id`
   - `ecommerce.value`
   - `ecommerce.currency`
4. Create a Custom Event trigger named `diagnostore_purchase`. Create a Google Ads
   Conversion Tracking tag with the Ads Conversion ID and Label, and map
   the above variables to Transaction ID, Conversion Value and Currency.
5. Configure the Google tag/Conversion Linker according to Google's GTM setup.
   Configure consent initialization and the site's CMP before publishing.
   Require appropriate consent (including ad_storage and ad_user_data)
   for the Ads tag; do not enable enhanced conversions, remarketing or
   customer/product-level data collection by default. Review automatic tags
   and page parameters for sensitive medical-related data.
6. Preview with Tag Assistant before publishing. Do not also import the same
   purchase as a second Primary conversion from GA4.

The event uses the actual verified Stripe amount charged in USD (including
shipping and discounts) and the unique order number. It does not send product
names, customer names, email addresses, or payment identifiers. COD is excluded.
Test Stripe payments do not emit purchase by default. For local or isolated
test GTM containers only, set CONVERSION_TRACKING_TEST_MODE=true on the server.
Never enable this flag with a live Google Ads conversion tag.

## Verify

- Successful Stripe payment: confirmation shows paid and one `diagnostore_purchase` push.
- Failed, canceled, pending or invalid payment: no `diagnostore_purchase` event.
- Stripe redirect / 3DS: confirmation URL has no Stripe query parameters.
- Guest checkout: confirmation is accessible without signing in.
- Refresh: identical transaction ID; Google Ads deduplicates.
- Without the GTM ID, no event is pushed.
- Without ad consent, the Google Ads tag must be blocked by GTM/CMP.
- No conversion for COD or test-mode Stripe unless the isolated test flag is on.

Browser-based conversion measurements may miss buyers who close the tab before
payment confirmation or deny consent. Asynchronous payments that complete after
the polling window require returning to the confirmation page within one hour.
