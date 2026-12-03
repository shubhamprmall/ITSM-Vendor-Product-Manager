ITSM PROCUREMENT DASHBOARD — QUICK SETUP
========================================

PUBLIC WEBSITE FILES
--------------------
index.html       Public IT procurement dashboard
styles.css       New, independent ITSM enterprise stylesheet
script.js        Search, vendor comparison, request cart and email workflow
vendors.json     Sample vendor, product and demo pricing data

NO ASSETS FOLDER
----------------
The public website has no assets/ folder dependency. Visual styling and the
hero illustration are created with CSS and text symbols.

TEST CATALOGUE
--------------
The included catalogue contains sample products: USB Keyboard, USB Optical
Mouse, Desktop Installation Charge, Desktop Cabinet / Body, 8GB DDR4 RAM,
512GB SATA SSD, 22-inch LED Monitor and H610 Motherboard. Three demo vendors
have different sample prices so product search and price comparison can be
tested immediately. These are illustrative test prices, not real quotations.

PUBLISHING WORKFLOW
-------------------
1. Open this folder through a local static server or publish its contents to
   GitHub Pages. A static server is recommended because the dashboard fetches
   vendors.json.
2. Keep index.html, styles.css, script.js and vendors.json together.
3. The private manager is kept separately in PRIVATE-LOCAL-TOOL. Do not upload
   that folder to GitHub Pages.
4. Edit vendors.json through the local manager, export it, then replace the
   public website/vendors.json with the updated file.

ORDER EMAIL
-----------
In script.js, replace ORDER_EMAIL = "your-email@example.com" with the correct
procurement mailbox. The order form opens a pre-filled email in the user's
default mail application; the user must review and send it.

IMPORTANT
---------
All sample vendors and prices are for functional testing only. Confirm actual
quotations, GST, delivery, warranty, stock and validity before procurement.
