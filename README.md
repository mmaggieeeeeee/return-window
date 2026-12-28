<p align="center">
  <img src="docs/cover.svg" width="100%" alt="Return Window — check a return deadline and save a reminder for 100 U.S. stores">
</p>

<p align="center">
  <strong><a href="Return-Window.html">Get the offline app</a></strong> &nbsp; · &nbsp;
  <a href="docs/stores.md">Browse all 100 stores</a> &nbsp; · &nbsp;
  <a href="#run-the-full-app">Run the full app</a> &nbsp; · &nbsp;
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

# Return Window

Bought two sizes and forgot to send one back? **Return Window** checks a U.S. store’s return and exchange rules for each item on your receipt. See which date matters, what you can get back, and when to act. Save a reminder before you close the tab.

🌱 **[100 U.S. stores](docs/stores.md) and growing.** I’ll keep adding retailers and updating return policies. [Suggest a store or report a policy change](https://github.com/mmaggieeeeeee/return-window/issues/new).

**Free and open source** &nbsp; · &nbsp; Works offline &nbsp; · &nbsp; No account needed &nbsp; · &nbsp; [MIT license](LICENSE)

## ⚡ Try it in a minute

1. **Download** [Return-Window.html](Return-Window.html). On GitHub, click **Download raw file** on the file page. If you already have the ZIP, extract it instead.
2. **Double-click `Return-Window.html`** on Windows or macOS. It opens in your browser. No installation, terminal, or API key needed.
3. Select **Try a sample receipt ↗**. The example opens in a new tab so you can keep your own receipt open.

To use it again, just reopen the same file. **Use `Return-Window.html` for offline use.** The separate `index.html` is for the full app below.

## 🧾 One shirt, two answers

A cotton shirt was ordered from JCPenney on March 1, 2026. In the sample, it’s March 4. The shirt can go back by **April 30**, but a size exchange has extra conditions. Return Window gives you a calendar file for the return and tells you what to confirm before counting on the exchange.

<p align="center">
  <img src="docs/receipt-result.png" width="500" alt="Cotton shirt at JCPenney. The return is eligible through April 30. The exchange needs confirmation.">
</p>

*Example from the full app. The offline edition skips online photo lookup.*

### Check your own purchase

- **Find the retailer.** Type the store name and select the match. Gap, Gap Factory, and Old Navy each have their own rules.
- **Enter your receipt.** Choose where you bought it, fill in the dates in MM/DD/YYYY format, and add each item. Answer the questions about tags, proof of purchase, and final sale. Choose an unsure option when available.
- **Select Check my items.** Read the return and exchange results separately. A later deadline may only cover store credit. **Needs confirmation** means you should check with the retailer before acting.
- **Save the date.** Download the `.ics` reminder, open it in your calendar, and confirm the event was added. If you decide to keep the item, **Keep this item** saves a short note in this browser where local storage is available.

> **Check the current policy before mailing anything.** The [store directory](docs/stores.md) links to the official U.S. policies and records when the links were checked. This release uses a December 2026 snapshot. Retailers can change their rules and make the final decision. Return Window does not initiate a return or create a shipping label.

## Choose your edition

| Feature | Offline file | Full app |
| --- | :---: | :---: |
| Manual checks for 100 U.S. stores | ✓ | ✓ |
| Separate return and exchange results | ✓ | ✓ |
| Calendar downloads and local notes | ✓ | ✓ |
| Profiles and custom avatars | — | ✓ |
| Receipt scanning and product photos | — | Optional keys |
| Scheduled email reminders | — | Optional email service |

## Run the full app

Install [Node.js 24 or newer](https://nodejs.org/) with npm. Download the source with **Code → Download ZIP** and extract it, or copy the repository URL from **Code → HTTPS** and clone it with Git. Open the folder containing `package.json`.

| Computer | Open a terminal in that folder | Start |
| --- | --- | --- |
| Windows | In File Explorer, click the address bar, type `cmd`, then press Enter. | `npm start` |
| macOS | Open Terminal, type `cd ` with a space, drag the folder into Terminal, then press Return. | `npm start` |

Open **[http://127.0.0.1:8080](http://127.0.0.1:8080)**. There are no packages to install. Keep the terminal open while you use the app. To stop it, press **Ctrl+C**. To restart, run **`npm start`** in the same folder and refresh the page.

If port 8080 is busy, run `npm start -- --port 8137` and open [http://127.0.0.1:8137](http://127.0.0.1:8137). If `npm` is missing, reopen your terminal after installing Node and check `node --version`.

Each person runs their own copy. The local server only accepts connections from the same computer. A phone cannot open your computer’s localhost address. For a mobile browser, the self-contained HTML file can also be served as a static HTTPS page.

## ✨ Make it yours

Select **Sign in / Create profile → Create a profile**. Pick a portrait, type an emoji, or upload and crop a photo. With a portrait, try a different hairstyle, expression, accessory, outfit, and background.

<p align="center"><img src="docs/avatar-start.webp" width="440" alt="Start with Female, Male, Emoji, or Upload photo"></p>

| Hairstyle | Accessories | Clothing |
| :---: | :---: | :---: |
| <img src="docs/avatar-hair.webp" width="240" alt="Short crop, curls, bob and long layers"> | <img src="docs/avatar-accessory.webp" width="240" alt="Round glasses, earrings and a headband"> | <img src="docs/avatar-clothes.webp" width="240" alt="Hoodie, striped sweater, blazer and polo"> |

### 💌 A reminder you can act on

With [email enabled](docs/services.md), sign in and check an item with a future deadline. Choose **Set deadline reminders**, select the dates you care about, then schedule up to five alerts per deadline. Use **My reminders** to change or cancel them.

<p align="center"><img src="docs/email-reminder.webp" width="760" alt="Example email showing the Free People item, refund method, and January 31 return deadline"></p>

**Email delivery needs the server running.** If your computer sleeps or you close the terminal, reminders can be delayed or missed. For a deadline you need away from your computer, import the calendar file.

### 📷 Prefer a receipt scan?

[Connect a provider](docs/services.md), select **AI scan**, choose screenshots from one order, then press **Send to AI scan**. Review the dates and final-sale labels before checking your items. You can use scanning as a guest. The rules engine calculates the deadlines.

Manual checks work without external services. Opening a store link visits the retailer. Scans, photo searches, and emails send data to their configured providers. See [privacy and setup](docs/services.md) before using a real receipt.

## Help keep the dates right

Spotted a changed policy? [Share the official link and a fictional example](CONTRIBUTING.md). If Return Window helped you catch a deadline, **star the repository** so it’s easy to find next time.

Built by **maggi3e3** · [MIT](LICENSE) · Independent project with no retailer affiliation.
