# Prepare the pilot for a public launch

## Choose the right release

| Release             | Status                         | What must be true                                                                                                                                                                |
| ------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local demo          | Ready to test with sample data | Users can browse shops, save requests, and review or delete them. No purchases or deliveries.                                                                                    |
| Hosted demo         | Not deployed                   | Use a test-only environment, keep it separate from production data, and do not collect real contact details. Put it behind invite access if you cannot prevent real submissions. |
| Private order pilot | Not ready                      | In one neighbourhood, test the full order flow with participating shops: stock check, quote approval, payment, delivery, and exceptions such as refunds.                         |
| Public ordering     | Not ready                      | Finish the checklist below and confirm that the pilot can handle orders, cancellations, refunds, and customer support before widening access.                                    |

Getting a public URL is not the same as opening for orders. Even if you have
shop approval, the current catalogue still contains sample listings, and the
app does not send requests to shops.

## Before opening for orders

1. Check the DukaanSe trademark, company-name, and domain availability.
2. Choose a serviceable neighbourhood and permitted product categories.
3. Publish the operator's legal identity, a working support contact, and
   a grievance process.
4. Review India-specific privacy, consumer, tax, food, and other relevant
   requirements with qualified advisers.
5. Verify shops and agree on fulfilment, fees, invoices, returns, and settlements.
6. Add authenticated merchant and operator interfaces. Restrict status changes
   to authorised roles and keep an audit history.
7. Add a shop-confirmed quote. Require customer approval for changes before
   exposing checkout.
8. Integrate a payment provider. Verify signed webhooks, deduplicate events,
   reconcile payments, and test refunds. Never collect payments through a
   rider's personal account.
9. Arrange delivery coverage, rider verification, pickup evidence, and
   failed-delivery handling. Do not fabricate live tracking.
10. Integrate Google Places through its authorised API if needed. A Maps
    listing is not merchant consent or inventory. Review attribution, caching,
    pricing, and licence restrictions before storing provider data.
11. Deploy PostgreSQL with TLS, backups, pooled connections, and restricted
    access. Apply the migration before serving traffic.
12. Add edge IP limits, bot protection where needed, structured redacted
    logs, error monitoring, and alerting. Do not log request bodies.
13. Add account recovery and a retention job. Clean old `request_limits`
    buckets regularly and define backup deletion periods.
14. Test real fulfilment and cancellation cases with willing pilot shops.
    Measure coordination time, rider waiting, refunds, repeat usage, and
    contribution after variable costs.

Keep medicines and high-value jewellery out of the pilot until category-specific
legal and operational requirements are met. Expand only after paid repeat
orders support the real delivery and coordination costs.
