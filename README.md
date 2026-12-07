# Rackr

Ask any shopping or flight site what you want, by typing or by voice.

## Ask (prompt or voice)
- **Flights (Skyscanner):** "Delhi se Goa sabse sasta flight", "Mumbai to Dubai direct, Feb to Apr", "Bangalore to Kolkata weekends under 5000". Rackr checks every day across the months you ask for (default: the next 12) and lists the cheapest dates, with a month-by-month price strip. Tap a date to open Skyscanner's live search for it.
- **Shopping (any store):** "between 60 and 90% off", "under 1500 with max discount", "biggest savings, no kids".
- Voice uses the browser's speech recognition; the site asks for mic permission the first time.

## Filters

- **Discount range** (e.g. 60% to 100%), even on sites that only offer fixed buckets like "40-70%"
- **Real discount maths**: works it out from the struck-through price when the site doesn't show a %
- **Sort by** highest discount, biggest savings amount, or price
- **Price range** and **keywords** (include / exclude)
- **Presets**: save any combo ("70%+ jackets under 2k") and reuse it on every site
- **Scan more**: on H&M it reads every page of the sale at once; elsewhere it auto-scrolls / clicks "load more"
- Works on Myntra, Ajio, Amazon, Flipkart, H&M, Zara, Shopify stores and most other shops

## Install (dev)
1. `chrome://extensions` → turn on **Developer mode**
2. **Load unpacked** → pick this folder
3. Pin Rackr, open any sale page, click the icon

Permissions: `activeTab` + `scripting` (only runs on the tab you click it on), `storage` (your presets). No servers, no tracking.
