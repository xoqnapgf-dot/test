# Suno v6 Remaster

A browser prompt-field viewer. In the encrypted gallery deployment, unlock the gallery once; Suno opens directly with no second password. Its collection is an encrypted project resource, delivered by the gallery service worker after the gallery is unlocked. Without the encrypted deployment and an unlocked gallery, the viewer shows a missing-data message.

The private deployment build reads the 75 records from the original Git version in memory and encrypts the generated `data/songs.js` as part of the build. Alternatively, set `SUNO_DATA_FILE` to a private local JSON file containing the 75 records; this is useful when the original Git history is unavailable. Do not commit that plaintext file. The old ZIP and its separate password are no longer used.

This protects the newly generated deployment, not old published files, public Git history, downloads, copies or caches. Anyone who can unlock the gallery can save and share the decrypted content. See the root README for the deployment and security limitations.
