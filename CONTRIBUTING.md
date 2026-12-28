# Help improve Return Window

## Report a policy change

Open an issue with the U.S. retailer, official URL, date you checked it, and the part of the rule that changed. Include a made-up purchase date, item category, order channel, expected result, and what the app showed. A short description is enough. Keep receipts, names, contact details, addresses, order numbers, tokens, and keys private.

A useful example is “The policy starts on delivery. My example was ordered March 1 and delivered March 5. The app started counting on March 1.” Note whether the issue affects a refund, credit, exchange, or a mail deadline.

## Change the code

1. Use Node 24 or later. Run `npm start` and open [the local app](http://127.0.0.1:8080). No package installation or external keys are required for manual entry.
2. Find the retailer in [the directory](docs/stores.md). The metadata lives in [data/stores.json](data/stores.json). Calculations live in `src/engine*.js` with retailer rules under `src/rules/`. The form and its store-specific questions live in `index.html` and `app.js`.
3. Add a test with fictional data for the last eligible day, the following day, and any ambiguous input. Evaluate returns and exchanges separately. If the rule does not establish a date, explain what to confirm and skip calendar export for that outcome.
4. Run `npm run portable` to rebuild the offline file and store list, then `npm test`. Commit both regenerated files if they change. The bundler supports this project’s static import patterns. Keep browser modules acyclic.
5. Verify the sample receipt and the changed store in both editions. In a pull request, include the official policy URL and the checks you ran.

For optional browser checks, install Python 3 and Playwright in a separate virtual environment with `python -m pip install playwright` and `python -m playwright install chromium`. With the app running on port 8080, run `python scripts/release-check.py` from the root. Screenshots go into the ignored `test-results/` folder.

Do not attach private data to an issue. Report sensitive security findings to the maintainer privately.
