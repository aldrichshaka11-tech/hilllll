# HillCharity production update | 18 December 2026

This is a source update for the existing manual UPI and bank transfer installation based on 4ea86e8. It includes the homepage refresh, December snowfall, public layout improvements, the Tuticorin redirect fix and the narrow donation header fix.

## Preserve the running installation

- Keep the current environment, database, uploaded media, service settings, proxy, admin accounts and all payment records. No environment file, database backup or uploaded media is included.
- No database migration, seed import, account provisioning, gateway changes or credential rotation is required for this release. Do not run initial setup or admin scripts.
- Confirm the running installation uses the same approved payment configuration as the previous release. Compare any host-only changes, especially payee details and QR assets, before switching. Stop if they differ. Never replace host customizations blindly.

## Stage and switch

1. Check the SHA-256 against the separately supplied checksum. Keep a backup of the running release, database and uploads. Leave the current service online.
2. Extract the ZIP into a new private release directory outside the public web root. Use the existing application service account. Keep the release archive and all configuration private.
3. Use Node 22.18 or newer within 22.x. Run `npm ci --include=dev`. Connect the existing protected production configuration and persistent uploads using the current hosting arrangement. Run `npm run build`.
4. Start the candidate privately on a spare loopback port using the existing service environment. Check the homepage, navigation, images and donation screen at phone and desktop widths. Verify the existing UPI payee, QR destination and bank details against approved records before cutover. Use a sandbox for any submission tests. Do not create live test donations.
5. Switch the existing service to the verified release, preserving its startup command, port and environment. Check the public homepage, donation amount and campaign selection, staff access, pending transfers and application logs. Leave payment verification with authorized staff.

## Rollback

If checks fail, switch back to the previous release and restart the service with the same environment and storage. Preserve all new transactions. Do not roll back the database for this application update.

