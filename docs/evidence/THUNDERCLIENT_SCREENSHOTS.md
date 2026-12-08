# Thunder Client and Report Screenshot Checklist

The Thunder Client VS Code extension is installed in this environment. Import [`SwiftParcel-Thunder-Client-Collection.postman_collection.json`](../SwiftParcel-Thunder-Client-Collection.postman_collection.json) using **Thunder Client → Collections → menu → Import**. The collection is Postman Collection 2.1 format, which Thunder Client can import without the Postman application.

## Prepare

1. Start MongoDB.
2. In VS Code terminal A, run `cd backend` and `npm start`.
3. In VS Code terminal B, run `cd frontend` and `npm run dev`.
4. In the imported Thunder collection variables, set `customerPassword` and `agentPassword`. The collection already has the customer and agent email addresses.
5. Run **Login customer**, then **GET hubs** so the collection stores the operational and inactive hub IDs.

## Capture each required screenshot

Use **Win+Shift+S** to capture the visible application after each request or view, and save the image in the report's evidence folder.

| Report item | What to show | Suggested filename |
|---|---|---|
| MyParcels page | Existing [API-backed screenshot](task2-my-parcels.png) shows status pills, filter, EXPRESS tag, and cancel control. Recreate in Chrome after customer login if a live capture is required. | `01-my-parcels.png` |
| Booking 201 | In Thunder Client send **POST book 2kg express (201 evidence)**. Show 201, returned tracking ID, and server charge 135. | `02-thunder-book-201.png` |
| Validation 400 | Send **POST parcel above 30kg (400 evidence)**. Show 400 and the `weightKg` maximum validation message. | `03-thunder-validation-400.png` |
| Build chunk | In VS Code terminal run `cd frontend; npm run build`. Capture output containing `AgentPanel-*.js`. | `04-agent-chunk-build.png` |
| Slow 3G chunk | In Chrome DevTools Network select Slow 3G, clear requests, sign in as the agent, then open `/agent`. Capture the AgentPanel chunk request. A request trace is already saved as [JSON](task2-agent-network-trace.json). | `05-agent-slow3g-network.png` |
| Cache MISS/HIT | In Thunder Client send agent login, **PATCH toggle hub (invalidate cache)**, **GET hubs - expect MISS**, then **GET hubs - expect HIT**. Capture response headers for each GET. Repeat the PATCH + GET pair twice more for the 3 timing samples. | `06-cache-miss.png`, `07-cache-hit.png` |
| Async notification | Keep the backend terminal visible, send the valid booking request in Thunder Client, and capture the requestLogger line before `[NOTIFY] done`. Existing log text is in [task5-notification-order.txt](task5-notification-order.txt). | `08-notification-order.png` |
| Saved MongoDB parcel | After a successful booking, open MongoDB Compass or Atlas to `swiftparcel` → `Parcel` and capture the saved document with its tracking ID, charge, status, and hub/customer references. | `09-mongodb-parcel.png` |

The API screenshots must show Thunder Client's actual response status/body or headers. The build, browser Network, console, and MongoDB images must show their respective real application windows; do not substitute the JSON/text evidence artifacts for these screenshots in the final PDF.
