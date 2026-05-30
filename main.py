from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import yfinance as yf
from groq import Groq
from dotenv import load_dotenv
import os
import math

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

def safe_float(value, default=0.0):
    try:
        f = float(value)
        if math.isnan(f) or math.isinf(f):
            return default
        return round(f, 2)
    except (TypeError, ValueError):
        return default

@app.get("/")
def root():
    # Same file Live Server opens — inline CSS/JS, no separate asset paths
    return FileResponse("index.html")

@app.get("/analyze/{ticker}")
def analyze(ticker: str):
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1mo")
        info = stock.info

        if hist.empty:
            return {"error": "Invalid ticker. Try RELIANCE.NS or TCS.NS"}

        closes = hist["Close"].dropna()
        current_price = closes.iloc[-1]
        price_1w_ago = closes.iloc[-5] if len(closes) >= 5 else closes.iloc[0]
        change_pct = ((current_price - price_1w_ago) / price_1w_ago) * 100

        summary = f"""
        Stock: {ticker}
        Current Price: ₹{current_price:.2f}
        1-Week Change: {change_pct:.2f}%
        52-Week High: {info.get('fiftyTwoWeekHigh', 'N/A')}
        52-Week Low: {info.get('fiftyTwoWeekLow', 'N/A')}
        PE Ratio: {info.get('trailingPE', 'N/A')}
        Market Cap: {info.get('marketCap', 'N/A')}
        Sector: {info.get('sector', 'N/A')}
        """

        prompt = f"""You are a professional stock market analyst AI.

Analyze this stock data and give a clear recommendation:

{summary}

Respond in EXACTLY this format:
RECOMMENDATION: [BUY / HOLD / SELL]
CONFIDENCE: [High / Medium / Low]
REASONING: [3-4 sentences explaining why]
RISK FACTORS: [2 key risks to watch]
"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}]
        )
        ai_text = response.choices[0].message.content

        dates = hist.index.strftime('%d %b').tolist()
        prices = [safe_float(p) for p in hist["Close"].tolist()]

        return {
            "ticker": ticker.upper(),
            "price": safe_float(current_price),
            "change_pct": safe_float(change_pct),
            "sector": info.get("sector") or "N/A",
            "ai_response": ai_text,
            "dates": dates,
            "prices": prices
        }

    except Exception as e:
        return {"error": str(e)}