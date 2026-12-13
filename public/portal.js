// Task 3c: the farmer portal. It talks to the MaziwaHub API with fetch().

// If this page is opened from another port (like 5500), the API is on port 3000.
// If Express serves this page itself (port 3000 or online), we use the same address.
const API = location.hostname === 'localhost' && location.port !== '3000' ? 'http://localhost:3000' : '';

const LIMIT = 5;         // 5 rows at a time
let token = null;
let farmerId = null;
let page = 1;
let totalPages = 1;

const $ = (id) => document.getElementById(id);

function showMessage(text) {
  $('message').textContent = text;
}

async function login() {
  showMessage('');
  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: $('phone').value, password: $('password').value }),
    });
    const data = await res.json();
    if (!res.ok) return showMessage(data.error);
    if (data.user.role !== 'farmer') return showMessage('This portal is for farmers only.');

    token = data.token;
    farmerId = data.user.farmerId;
    page = 1;
    $('loginBox').classList.add('hidden');
    $('portalBox').classList.remove('hidden');
    await loadDeliveries();
    await loadPayment();
  } catch (err) {
    // A CORS block or a stopped server both end up here
    showMessage('Cannot reach the API. Is the server running? Is CORS allowed?');
  }
}

async function loadDeliveries() {
  showMessage('');
  try {
    const res = await fetch(`${API}/api/farmers/${farmerId}/deliveries?page=${page}&limit=${LIMIT}`, {
      headers: { Authorization: 'Bearer ' + token },
    });
    const data = await res.json();
    if (!res.ok) return showMessage(data.error);

    $('welcome').textContent = `Hello ${data.farmer.name} (${data.farmer.farmer_no})`;
    totalPages = data.totalPages;

    const tbody = $('rows');
    tbody.innerHTML = '';
    for (const d of data.data) {
      const tr = document.createElement('tr');
      for (const value of [d.delivery_date, d.centre, d.litres, d.rate, d.amount]) {
        const td = document.createElement('td');
        td.textContent = value; // textContent is safe (no HTML is run)
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }

    $('pageInfo').textContent = `Page ${data.page} of ${Math.max(totalPages, 1)} (${data.total} deliveries)`;
    $('prevBtn').disabled = page <= 1;
    $('nextBtn').disabled = page >= totalPages;
  } catch (err) {
    showMessage('Cannot reach the API. Is the server running? Is CORS allowed?');
  }
}

async function loadPayment() {
  try {
    const res = await fetch(`${API}/api/payments/${farmerId}?month=2026-10`, {
      headers: { Authorization: 'Bearer ' + token },
    });
    const data = await res.json();
    if (!res.ok) return;
    $('payment').textContent =
      `October 2026: ${data.totalLitres} litres, KES ${data.totalAmount}. ` +
      (data.payoutApproved ? 'Payout approved.' : 'Payout not approved yet.');
  } catch (err) {
    /* the payment box is optional, so we ignore errors here */
  }
}

function logout() {
  token = null;
  farmerId = null;
  $('portalBox').classList.add('hidden');
  $('loginBox').classList.remove('hidden');
  $('password').value = '';
}

$('loginBtn').addEventListener('click', login);
$('logoutBtn').addEventListener('click', logout);
$('prevBtn').addEventListener('click', () => { page--; loadDeliveries(); });
$('nextBtn').addEventListener('click', () => { page++; loadDeliveries(); });
