/* =========================================================
   reports.js — Laporan keuangan per periode:
   statistik, grafik tren, komposisi pengeluaran, tabel rekap.
   Tombol ekspor diaktifkan di Tahap 12 (export.js).
   ========================================================= */

const periodSelect = document.getElementById('period');
let trendChart = null;
let categoryChart = null;

function renderReport() {
  const keys = lastMonthKeys(Number(periodSelect.value));
  // 'YYYY-MM' bisa dibandingkan sebagai teks karena urutannya sama dengan waktu
  const list = DUMMY.transactions.filter((t) => t.date.slice(0, 7) >= keys[0]);
  const income = sumAmount(list, 'income');
  const expense = sumAmount(list, 'expense');
  const net = income - expense;

  document.getElementById('period-label').textContent = `${monthLabel(keys[0], true)} – ${monthLabel(keys[keys.length - 1], true)}`;

  document.getElementById('report-stats').innerHTML = [
    statCardHtml({ label: 'Total Pemasukan', value: formatRupiah(income), iconName: 'income', tone: 'green' }),
    statCardHtml({ label: 'Total Pengeluaran', value: formatRupiah(expense), iconName: 'expense', tone: 'red' }),
    statCardHtml({ label: 'Selisih (Tabungan)', value: formatRupiah(net), iconName: 'wallet', tone: 'navy' }),
    statCardHtml({ label: 'Rasio Tabungan', value: `${income ? Math.round((net / income) * 100) : 0}%`, iconName: 'percent', tone: 'amber', note: 'Selisih dibagi pemasukan' }),
  ].join('');

  // ---- Data per bulan ----
  const monthly = keys.map((k) => {
    const items = list.filter((t) => t.date.startsWith(k));
    const inc = sumAmount(items, 'income');
    const exp = sumAmount(items, 'expense');
    return { key: k, income: inc, expense: exp, net: inc - exp };
  });

  trendChart?.destroy();
  trendChart = new Chart(document.getElementById('trend-chart'), {
    type: 'line',
    data: {
      labels: monthly.map((m) => monthLabel(m.key)),
      datasets: [
        { label: 'Pemasukan', data: monthly.map((m) => m.income), borderColor: '#10b981', backgroundColor: '#10b981', tension: 0.35 },
        { label: 'Pengeluaran', data: monthly.map((m) => m.expense), borderColor: '#0f1e3d', backgroundColor: '#0f1e3d', tension: 0.35 },
        { label: 'Selisih', data: monthly.map((m) => m.net), borderColor: '#94a3b8', backgroundColor: '#94a3b8', borderDash: [6, 4], tension: 0.35 },
      ],
    },
    options: axisChartOptions(),
  });

  document.getElementById('monthly-table').innerHTML = monthly.slice().reverse().map((m) => `
    <tr>
      <td>${monthLabel(m.key, true)}</td>
      <td class="text-right text-income">${formatRupiah(m.income)}</td>
      <td class="text-right text-expense">${formatRupiah(m.expense)}</td>
      <td class="text-right fw-bold">${formatRupiah(m.net)}</td>
    </tr>`).join('');

  // ---- Data per kategori (pengeluaran) ----
  const totals = {};
  list.filter((t) => t.type === 'expense').forEach((t) => {
    totals[t.categoryId] = (totals[t.categoryId] || 0) + t.amount;
  });
  const ids = Object.keys(totals).sort((a, b) => totals[b] - totals[a]); // terbesar dulu

  categoryChart?.destroy();
  categoryChart = new Chart(document.getElementById('category-chart'), {
    type: 'doughnut',
    data: {
      labels: ids.map((id) => getCategory(id).name),
      datasets: [{ data: ids.map((id) => totals[id]), backgroundColor: ids.map((id) => getCategory(id).color), borderWidth: 0 }],
    },
    options: doughnutChartOptions(),
  });

  document.getElementById('category-table').innerHTML = ids.map((id) => {
    const cat = getCategory(id);
    return `
      <tr>
        <td><span class="cat-dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</td>
        <td class="text-right">${formatRupiah(totals[id])}</td>
        <td class="text-right">${expense ? Math.round((totals[id] / expense) * 100) : 0}%</td>
      </tr>`;
  }).join('') || '<tr><td colspan="3"><div class="empty-state">Belum ada pengeluaran.</div></td></tr>';
}

document.querySelectorAll('[data-export]').forEach((btn) =>
  btn.addEventListener('click', () => showToast(`Ekspor ${btn.dataset.export} akan aktif di Tahap 12.`)));

periodSelect.addEventListener('change', renderReport);
document.addEventListener('data:changed', renderReport);
renderReport();
