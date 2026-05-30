// Always call FastAPI on port 5000 (works even if the page was opened elsewhere)
const API_BASE = 'http://127.0.0.1:5000'

let priceChart = null

function renderPriceChart(dates, prices, ticker) {
  const canvas = document.getElementById('priceChart')
  if (!canvas || typeof Chart === 'undefined') return
  if (!dates?.length || !prices?.length) return

  if (priceChart) {
    priceChart.destroy()
    priceChart = null
  }

  const ctx = canvas.getContext('2d')
  priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: ticker + ' Close (₹)',
        data: prices,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointHoverRadius: 5,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8' } },
      },
      scales: {
        x: {
          ticks: { color: '#64748b', maxTicksLimit: 8 },
          grid: { color: 'rgba(51, 65, 85, 0.5)' },
        },
        y: {
          ticks: { color: '#64748b' },
          grid: { color: 'rgba(51, 65, 85, 0.5)' },
        },
      },
    },
  })
}

async function analyze() {
  const ticker = document.getElementById('tickerInput').value.trim()
  if (!ticker) return

  document.getElementById('result').classList.add('hidden')
  document.getElementById('error').classList.add('hidden')
  document.getElementById('loader').classList.remove('hidden')

  try {
    const url = `${API_BASE}/analyze/${encodeURIComponent(ticker)}`
    const res = await fetch(url)

    if (!res.ok) {
      let detail = ''
      try {
        const errBody = await res.json()
        detail = errBody.detail || errBody.error || ''
      } catch (_) {}
      throw new Error(
        detail || `Server returned ${res.status}. Check the uvicorn terminal for errors.`
      )
    }

    const data = await res.json()
    document.getElementById('loader').classList.add('hidden')

    if (data.error) {
      document.getElementById('error').textContent = '❌ ' + data.error
      document.getElementById('error').classList.remove('hidden')
      return
    }

    document.getElementById('stockName').textContent = data.ticker
    document.getElementById('stockPrice').textContent = '₹' + data.price
    document.getElementById('stockSector').textContent = data.sector

    const changeEl = document.getElementById('stockChange')
    changeEl.textContent = data.change_pct + '%'
    changeEl.className = 'value ' + (data.change_pct >= 0 ? 'positive' : 'negative')

    const recBox = document.getElementById('recommendation')
    recBox.className = 'recommendation'
    if (data.ai_response) {
      recBox.textContent = data.ai_response
      if (data.ai_response.includes('BUY')) recBox.classList.add('buy')
      else if (data.ai_response.includes('SELL')) recBox.classList.add('sell')
      else recBox.classList.add('hold')
    } else if (data.ai_warning) {
      recBox.textContent = '⚠️ AI unavailable: ' + data.ai_warning
      recBox.classList.add('hold')
    } else {
      recBox.textContent = '⚠️ No AI recommendation returned.'
      recBox.classList.add('hold')
    }

    renderPriceChart(data.dates, data.prices, data.ticker)
    document.getElementById('result').classList.remove('hidden')
  } catch (err) {
    document.getElementById('loader').classList.add('hidden')
    const msg = err.message || String(err)
    const isNetwork =
      msg.includes('Failed to fetch') ||
      msg.includes('NetworkError') ||
      msg.includes('Load failed')

    document.getElementById('error').textContent = isNetwork
      ? '❌ Could not connect to server. Run: uvicorn main:app --reload --port 5000 — then open http://127.0.0.1:5000'
      : '❌ ' + msg
    document.getElementById('error').classList.remove('hidden')
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('tickerInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') analyze()
  })
})
