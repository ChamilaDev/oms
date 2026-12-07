# Reference designs

These are the approved Conduit screens from the design canvas, exported as HTML. Open any `.dc.html` file in a browser to see it (they load `cd.css` from this folder).

They are a visual and copy reference only. Rebuild each screen with React, Tailwind and shadcn as described in `CLAUDE.md`. Don't copy the HTML or the `cd-*` classes into the app.

| File | Route |
|---|---|
| Login.dc.html | /login |
| Main.dc.html | / (Overview) |
| Orders.dc.html | /orders |
| OrderDetail.dc.html | /orders/:id |
| Exceptions.dc.html | /exceptions |
| Fulfillment.dc.html | /fulfillment |
| Shipments.dc.html | /shipments |
| Returns.dc.html | /returns |
| Inventory.dc.html | /inventory |
| Customers.dc.html | /customers |
| Analytics.dc.html | /analytics |
| Automations.dc.html | /automations |
| Scout.dc.html | /scout |
| Settings.dc.html | /settings/channels |
| Rail.dc.html | the left icon rail used on every page |

Dark mode in the canvas was the same markup with `theme="dark"`. In the app it is the `.dark` class on `<html>` and the tokens in `design-system/globals.css`.
