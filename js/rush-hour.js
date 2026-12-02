// Tarif jam sibuk untuk Book Your Ride (tambahan persen pada tarif per km). Ubah di sini; config.js tidak perlu disentuh.
// Berlaku berdasarkan tanggal & jam JEMPUT yang diisi pelanggan. Jam mulai termasuk, jam akhir tidak termasuk.
const RUSH = {
  enabled: true,
  surchargePercent: 20,
  days: [1, 2, 3, 4, 5],                        // 0=Minggu, 1=Senin ... 6=Sabtu
  windows: [["07:00", "09:00"], ["16:00", "19:00"]]
};
const RushHour = (() => {
  const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayOf = (iso) => new Date(iso + "T00:00:00Z").getUTCDay();
  const mins = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  function percentFor(dateISO, time) {
    if (!RUSH.enabled || !dateISO || !time || !RUSH.days.includes(dayOf(dateISO))) return 0;
    const m = mins(time);
    return RUSH.windows.some(([a, b]) => m >= mins(a) && m < mins(b)) ? RUSH.surchargePercent : 0;
  }
  const label = () => `Rush hour rate (+${RUSH.surchargePercent}% per km)`;
  function ruleText() {
    const d = [...RUSH.days].sort((a, b) => a - b), range = d.length > 2 && d.every((x, i) => i === 0 || x === d[i - 1] + 1);
    const days = range ? `${SHORT[d[0]]}–${SHORT[d[d.length - 1]]}` : d.map((x) => SHORT[x]).join(", ");
    return `${days}, ${RUSH.windows.map(([a, b]) => `${a}–${b}`).join(" and ")}`;
  }
  return { percentFor, label, ruleText };
})();
if (typeof module !== "undefined") module.exports = { RUSH, RushHour };
