* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Segoe UI', sans-serif;
  background: #0f172a;
  color: #e2e8f0;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.container {
  width: 100%;
  max-width: 700px;
}

h1 { font-size: 28px; margin-bottom: 6px; }
.subtitle { color: #94a3b8; margin-bottom: 30px; font-size: 14px; }

.search-box {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
}

input {
  flex: 1;
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #1e293b;
  color: #e2e8f0;
  font-size: 15px;
  outline: none;
}

input:focus { border-color: #6366f1; }

button {
  padding: 12px 24px;
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  cursor: pointer;
  font-weight: 600;
}

button:hover { background: #4f46e5; }

.stock-info {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.info-card {
  background: #1e293b;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label { font-size: 11px; color: #64748b; text-transform: uppercase; }
.value { font-size: 16px; font-weight: 600; }

.recommendation {
  background: #1e293b;
  border-radius: 12px;
  padding: 20px;
  white-space: pre-line;
  font-size: 15px;
  line-height: 1.7;
  border-left: 4px solid #6366f1;
  margin-bottom: 20px;
}

.buy { border-left-color: #22c55e; }
.sell { border-left-color: #ef4444; }
.hold { border-left-color: #f59e0b; }

.loader { color: #94a3b8; font-size: 15px; margin-bottom: 16px; }
.error { color: #ef4444; font-size: 14px; margin-bottom: 16px; }
.hidden { display: none; }

.positive { color: #22c55e; }
.negative { color: #ef4444; }

.chart-box {
  background: #1e293b;
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
}

.chart-box h3 {
  font-size: 15px;
  margin-bottom: 16px;
  color: #94a3b8;
}

#priceChart {
  width: 100% !important;
  height: 300px !important;
}