# form filler against sample forms. Run: python3 tests/filler.test.py
import asyncio, os, sys
from playwright.async_api import async_playwright
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "..", "popup", "popup.js")).read()
fn = src[src.index("function fillVisaForm(t) {"):]
trip = {"arrive": "2027-02-04", "leave": "2027-02-09", "days": 6, "nights": 5, "entry": {"code": "KUL", "city": "Kuala Lumpur"}, "exit": {"code": "KUL", "city": "Kuala Lumpur"}, "from": {"code": "DEL", "city": "New Delhi"}, "fromCountry": "India", "airline": "IndiGo", "flightIn": "6E1047", "stay": {"name": "Hotel Stripes", "address": "25 Jalan Kamunting", "city": "Kuala Lumpur", "postcode": "50300"}}
EXPECT = {
  "visa-form.html": {"a1": "04/02/2027", "d2": "2027-02-09", "stay": "6", "pur": "t", "cob": "India", "accommodationStay": "01", "accommodationAddress1": "25 Jalan Kamunting", "accommodationPostcode": "50300", "vesselNm": "6E1047", "fullname": "", "ppno": "", "em": "", "homeaddr": ""},
  "mdac-like.html": {"arrDt": "04/02/2027", "depDt": "09/02/2027", "vesselNm": "6E1047", "trvlMode": "AIR", "embark": "IND", "name": "", "passNo": "", "dob": "", "passExpDte": "", "email": ""},
}
async def main():
  bad = 0
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for f, exp in EXPECT.items():
      pg = await b.new_page(); await pg.goto("file://" + os.path.join(here, "fixtures", f))
      await pg.evaluate("(t)=>{" + fn + "\nreturn fillVisaForm(t)}", trip)
      got = await pg.evaluate("Object.fromEntries([...document.querySelectorAll('input,select')].map(e=>[e.name||e.id,e.value]))")
      for k, v in exp.items():
        if got.get(k) != v: bad += 1; print("FAIL", f, k, repr(got.get(k)), "!=", repr(v))
  n = sum(len(e) for e in EXPECT.values())
  print(f"{n - bad}/{n}"); sys.exit(1 if bad else 0)
asyncio.run(main())
