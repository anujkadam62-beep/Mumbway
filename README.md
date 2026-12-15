# Mumbway
The dist folder contains the complete website with centered branding. Deploy that folder to a static HTTPS host. For Netlify Drop, extract the ZIP and drag dist onto the upload area.

## Preview locally
From the extracted folder run `python -m http.server 8000 --directory dist` and open http://localhost:8000. On Windows you can use py instead of python.

## Edit
Install Node.js and run `npm ci`, then `npm run build` after changes to app.jsx, art.jsx or transit.js. CSS and static assets live in dist. Keep this folder when rebuilding.

This prototype stores data in the browser. Fares, timings, payments and tickets are simulated. No real tickets are included.

## Photo
Bandra–Worli Sea Link during sunset by Irfan456shaikh, CC BY-SA 4.0. Displayed with responsive cropping.
https://commons.wikimedia.org/wiki/File:Bandra%E2%80%93Worli_Sea_Link_during_sunset.jpg
https://creativecommons.org/licenses/by-sa/4.0/
