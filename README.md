# Freshbots bot builder

An interactive prototype of a conversational bot builder. You can design a bot's flows, configure the APIs it calls, and talk to the bot you built.

It is plain HTML, CSS and JavaScript with no build step and no dependencies.

## Run it

Open `index.html` in a browser at least 1120px wide. To serve it locally instead:

```sh
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Things to try

1. **Create a bot.** Choose New Bot, pick a template, then name it.
2. **Add dialogs.** Each one can show a message or ask for an answer by button, dropdown, carousel, text field, content list or rating.
3. **Branch the conversation.** Select a reply button to choose the flow or dialog it opens, or add a new flow from there.
4. **Reuse answers.** Insert content adds a value such as `{{1.2-Value}}` to a message.
5. **Add actions and conditions** from the other two tabs of the dialog panel.
6. **Preview.** The play button runs the bot as built, including links, conditions and input checks.
7. **Configure an API** in the six-step API Library panel. Step 5 can simulate a 403 error.

Your work is saved in your browser. To start again, go to Admin and choose Reset.

## What is simulated

- API calls, client-side actions and agent assignment are shown as notes. Nothing is sent anywhere.
- All sample data is placeholder data. Use sample values only in the authentication step, because they are stored in your browser.
- Language Bots, Customize Widget, Audit Log and the channel integrations are labels only.

## Files

| Path | Purpose |
| --- | --- |
| `assets/freshbots-icon.svg` | Freshbots app icon, used in the left navigation and browser tab |
| `assets/integrations/` | Integration and channel icons on the Admin and Create New Bot pages |
| `css/tokens.css` | Colour, radius and shadow tokens, matching the Figma design system |
| `css/app.css` | Layout and components |
| `js/data.js` | Sample bots, templates and APIs |
| `js/store.js` | State, saving and lookups |
| `js/preview.js` | Runs the conversation in the preview |
| `js/views.js` | Every screen |
| `js/app.js` | Routing and events |
| `js/icons.js` | Icons, several based on [Lucide](https://lucide.dev) (ISC licence) |

This is a portfolio prototype. It is not an official Freshworks product, and product names belong to their owners.
