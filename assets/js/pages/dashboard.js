/* =========================================================
   dashboard.js — Logika halaman Dashboard:
   kartu statistik, 2 grafik, transaksi terbaru, ringkasan anggaran.
   ========================================================= */

let cashflowChart = null;
let expenseChart = null;

// Satu baris transaksi (dipakai di daftar "Transaksi Terbaru")
function txItemHtml(t) {
  const cat = getCategory(t.categoryId);
  const isIncome = t.type === 'income';
  return `
    <li class="tx-item">
      <span class="tx-icon" style="background:${cat.color}1f;color:${cat.color}">${icon(isIncome ? 'income' : 'expense')}</span>
      <div class="tx-info">
        <strong>${escapeHtml(t.note)}</strong>
        <span>${escapeHtml(cat.name)} · ${formatDate(t.date)}</span>
      </div>
      <span class="tx-amount ${isIncome ? 'text-income' : 'text-expense'}">${isIncome ? '+' : '−'}${formatRupiah(t.amount)}</span>
    </li>`;
}

function renderStats(all, thisMonth, budgets) {
  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const usedBudget = budgets.reduce((s, b) => s + b.used, 0);
  const usedPct = totalBudget ? Math.round((usedBudget / totalBudget) * 100) : 0;

  document.getElementById('stats').innerHTML = [
    statCardHtml({
      label: 'Total Saldo',
      value: formatRupiah(sumAmount(all, 'income') - sumAmount(all, 'expense')),
      iconName: 'wallet',
      tone: 'navy',
      note: 'Seluruh pemasukan dikurangi pengeluaran',
    }),
    statCardHtml({
      label: 'Pemasukan Bulan Ini',
      value: formatRupiah(sumAmount(thisMonth, 'income')),
      iconName: 'income',
      tone: 'green',
      note: `${thisMonth.filter((t) => t.type === 'income').length} transaksi`,
    }),
    statCardHtml({
      label: 'Pengeluaran Bulan Ini',
      value: formatRupiah(sumAmount(thisMonth, 'expense')),
      iconName: 'expense',
      tone: 'red',
      note: `${thisMonth.filter((t) => t.type === 'expense').length} transaksi`,
    }),
    statCardHtml({
      label: 'Sisa Anggaran',
      value: formatRupiah(totalBudget - usedBudget),
      iconName: 'target',
      tone: 'amber',
      note: `${usedPct}% terpakai dari ${formatRupiah(totalBudget)}`,
    }),
  ].join('');
}

function renderCharts(thisMonth) {
  // Grafik batang: 6 bulan terakhir
  const keys = lastMonthKeys(6);
  const perMonth = keys.map((k) => STORE.transactions.filter((t) => t.date.startsWith(k)));

  cashflowChart?.destroy(); // hapus grafik lama sebelum menggambar ulang
  cashflowChart = new Chart(document.getElementById('cashflow-chart'), {
    type: 'bar',
    data: {
      labels: keys.map((k) => monthLabel(k)),
      datasets: [
        { label: 'Pemasukan', data: perMonth.map((l) => sumAmount(l, 'income')), backgroundColor: '#10b981', borderRadius: 6, maxBarThickness: 26 },
        { label: 'Pengeluaran', data: perMonth.map((l) => sumAmount(l, 'expense')), backgroundColor: '#0f1e3d', borderRadius: 6, maxBarThickness: 26 },
      ],
    },
    options: axisChartOptions(),
  });

  // Grafik donat: pengeluaran bulan ini per kategori
  const totals = {};
  thisMonth.filter((t) => t.type === 'expense').forEach((t) => {
    totals[t.categoryId] = (totals[t.categoryId] || 0) + t.amount;
  });
  const ids = Object.keys(totals);

  expenseChart?.destroy();
  expenseChart = new Chart(document.getElementById('expense-chart'), {
    type: 'doughnut',
    data: {
      labels: ids.map((id) => getCategory(id).name),
      datasets: [{ data: ids.map((id) => totals[id]), backgroundColor: ids.map((id) => getCategory(id).color), borderWidth: 0 }],
    },
    options: doughnutChartOptions(),
  });
}

function renderBudgetSummary(budgets) {
  const box = document.getElementById('budget-summary');
  if (!budgets.length) {
    box.innerHTML = '<div class="empty-state">Belum ada anggaran bulan ini.</div>';
    return;
  }
  box.innerHTML = budgets.map((b) => `
    <div class="budget-item">
      <div class="budget-head">
        <span><span class="cat-dot" style="background:${b.category.color}"></span>${escapeHtml(b.category.name)}</span>
        <span class="text-muted">${b.percent}%</span>
      </div>
      ${progressBarHtml(b.percent)}
      <div class="budget-foot">
        <span>${formatRupiah(b.used)} / ${formatRupiah(b.amount)}</span>
        <span class="${b.remaining < 0 ? 'text-expense' : ''}">${b.remaining < 0 ? 'Lebih ' + formatRupiah(-b.remaining) : 'Sisa ' + formatRupiah(b.remaining)}</span>
      </div>
    </div>`).join('');
}

function renderDashboard() {
  const monthKey = toMonthKey(new Date());
  const all = STORE.transactions;
  const thisMonth = all.filter((t) => t.date.startsWith(monthKey));
  const budgets = getBudgetUsage(monthKey);

  document.getElementById('user-name').textContent = currentUser.name.split(' ')[0] || 'Pengguna';
  document.getElementById('current-month').textContent = monthLabel(monthKey, true);

  renderStats(all, thisMonth, budgets);
  renderCharts(thisMonth);
  document.getElementById('recent-list').innerHTML =
    all.slice(0, 6).map(txItemHtml).join('') || '<li class="empty-state">Belum ada transaksi.</li>';
  renderBudgetSummary(budgets);
}

renderDashboard();
document.addEventListener('data:changed', renderDashboard); // render ulang setelah tambah transaksi
