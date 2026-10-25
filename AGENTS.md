# Architecture rules

- Local market and gold/silver hooks subscribe directly to their separate Firestore collections with `onSnapshot`, so unavailable Cloud requests cannot block rates or live updates.
- Local market display uses ordered canonical documents sorted numerically; ignore unordered legacy aliases to keep the eight-rate display without duplicates or mixed-type sorting errors.
- Update Firestore documents with field masks to preserve labels, categories, ordering, and other display metadata when changing prices.