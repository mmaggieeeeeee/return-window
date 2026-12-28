# Optional services and privacy

[Back to Return Window](../README.md) · These settings are for the local Node app. The standalone HTML file ignores them.

## Start with a private settings file

Stop the server with **Ctrl+C**. In the folder with `package.json`, copy [the blank example](../.env.example) to `.env.local`. If you already have a settings file, edit that file instead of overwriting it.

| Shell | First-time copy |
| --- | --- |
| Windows Command Prompt | `copy .env.example .env.local` |
| macOS Terminal | `cp .env.example .env.local` |

Open `.env.local` in a plain-text editor. Fill in just the settings you want, save, then run **`npm start`**. Restart after each change. The file must be named exactly `.env.local`, with no extra `.txt` extension. Keep it out of Git, shared ZIPs, screenshots, and browser code. Providers may charge for usage.

## Receipt scanning

Set **one** provider and the matching key. Use a key from your own provider account.

| Provider | Setting | Private value |
| --- | --- | --- |
| Google Gemini | `AI_SCAN_PROVIDER=gemini` | `GEMINI_API_KEY` |
| OpenAI | `AI_SCAN_PROVIDER=openai` | `OPENAI_API_KEY` |
| Demo without a key | `AI_SCAN_PROVIDER=mock` | None. Returns simulated data. |

Choose **AI scan**, select images of the same receipt in order and press **Send to AI scan**. Crop out addresses, payment details, and unrelated items first. The server forwards the selected images to the live provider. A model can misread a date or miss an exception. Review the fields before relying on them.

Usage counters are stored under `.private/`. Raw model response logging is off by default. The included request limits and estimated budget are local safeguards. Check usage and billing with the provider. Leave `AI_SCAN_PROVIDER` blank to turn scanning off.

## Photos and email

- **Product photos** use `BRAVE_SEARCH_API_KEY`. A lookup sends the selected store, product name, optional SKU, and visible product details to Brave Search. Loading a thumbnail contacts the image service. Store search links open a retailer site with the query.
- **Email reminders** use `RESEND_API_KEY` and `REMINDER_FROM_EMAIL`. Use a sender allowed by your Resend account. Sign in, check an eligible item, select **Set deadline reminders**, choose the local times, verify the recipient, and select **Schedule selected reminders**. Resend receives the destination and message, including item and deadline. The local server must be awake, online, and running to send on time.

These providers have their own data retention practices. This distribution includes no shared account, keys, or hosted email worker.

## What stays on this device

**Keep this item** stores a short note in browser storage, separate from the profile. Remove it under **Saved items**. File-based browser storage may be unavailable or change when you move the HTML file. Imported calendar events live in your calendar and may sync with your calendar provider.

Local profiles and reminders use a SQLite database in the home folder under `.return-window/profiles.sqlite`. It contains contact details, avatar, password hashes, and reminder records. Use a unique password. Treat the database and companion files as private. To reset all local accounts, stop the app and move the entire `.return-window` folder to a private backup location before restarting. This also removes pending reminders from the active copy.

The server binds to `127.0.0.1`. Keep it local. A shared production service would need its own access controls, abuse prevention, transport security, and data handling review.
