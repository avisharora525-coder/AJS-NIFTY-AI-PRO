# AJS NIFTY AI PRO — NIFTY Only Data Dashboard

यह build केवल **NIFTY 50 Index और NIFTY Options** दिखाता है। इसमें कोई Bank Nifty या individual-stock dashboard नहीं है। UI data-only है; कोई order-placement control नहीं है। Paper mode server में ON और real orders OFF/fail-closed रहते हैं।

## Windows 11 पर चलाने का तरीका
1. ZIP को एक नए folder में पूरा Extract करें।
2. Node.js 18 या नया install होना चाहिए।
3. `START_AJS_TRADING.bat` पर double-click करें। पहली बार dependencies install होंगी और Chrome में `http://localhost:3000` खुलेगा।
4. Dashboard में **Settings** खोलें। अपना Upstox daily access token paste करके **Verify & Save** दबाएं। Token इस computer पर local credential file में save होता है; browser में वापस नहीं भेजा जाता।
5. Market feed connect होने पर NIFTY LTP live updates आएगा। अन्य market data server-side cache के साथ refresh होगा।

## Dashboard data
- NIFTY 50 LTP, daily change और trend
- CALL / PUT technical score (5 technical checks पर आधारित; जीत की probability नहीं)
- RSI(14), EMA 9/21/50, VWAP, 15-minute momentum और volume ratio
- Nearest expiry ATM CE/PE premium
- Nearest expiry aggregate CALL OI, PUT OI, PCR और available OI change snapshots
- ATM के आसपास पांच strikes का OI/ΔOI
- Previous-day और current-day Low / Medium / High range
- Previous-day OHLC से S3, S2, S1, Pivot, R1, R2, R3; India VIX context value

## Data limitations
- Upstox access token daily expire हो सकता है; नया token Settings में डालें।
- India VIX को Upstox के `NSE_INDEX|India VIX` instrument से अलग volatility context metric के रूप में fetch किया जाता है; unavailable होने पर field साफ तौर पर unavailable दिखाता है।
- OI change पहली snapshot पर उपलब्ध नहीं होता; अगली successful snapshot के बाद difference दिखेगा।
- Weekend/market holiday पर live ticks नहीं आएंगे; उपलब्ध historical data दिखाई दे सकता है।
- NIFTY 50 constituent breadth (50 कंपनियों का positive/neutral/negative count) इस NIFTY-only data view में शामिल नहीं है। इसे जोड़ने के लिए सभी constituents के verified instrument keys और quote feed अलग से configure करने होंगे।
- Data refresh is not guaranteed at a fixed exchange latency. A stale/missing value is shown as unavailable, never fabricated as zero.

## Security
- ZIP में कोई Upstox access token या `.env` शामिल नहीं है।
- `.upstox-credentials.json` local machine पर बनता है और `.gitignore` में है।
- Public deployment के लिए `NODE_ENV=production` और कम-से-कम 32-character random `AJS_API_KEY` आवश्यक है। Upstox token को server environment secret में रखें; public internet पर local Settings token route इस्तेमाल नहीं किया जा सकता।
- Real broker order placement disabled है। यह app market-data dashboard है, auto-trading system नहीं।

## Verification
`npm run check` और `npm run test:all` चलाएं। Tests code/safety checks हैं; ये Upstox live feed या आपके broker account की availability प्रमाणित नहीं करते।
