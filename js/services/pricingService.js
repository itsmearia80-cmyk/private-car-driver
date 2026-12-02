const PricingService = (() => {
  // returnKm opsional: jarak kembali sebenarnya (perjalanan beberapa tujuan). Tanpa returnKm, pulang-pergi = 2x jarak (aturan awal).
  // Jarak dibulatkan ke 0,1 km SEBELUM dikali tarif, supaya angka yang tampil di layar x tarif = biaya yang ditagih.
  const r1 = (n) => Math.round(n * 10) / 10;
  const billableDistance = (km, tripType, returnKm) => (tripType === "round-trip" ? r1(km) + r1(returnKm != null ? returnKm : km) : r1(km));
  const calculateDistanceCost = (km, tripType, returnKm) =>
    Math.round(billableDistance(km, tripType, returnKm) * CONFIG.pricing.pricePerKm);
  const calculateWaitingCost = (h) =>
    h <= 0 ? 0 : CONFIG.pricing.firstWaitingHour + (h - 1) * CONFIG.pricing.additionalWaitingHour;
  const calculateTotalFare = (distanceCost, waitingCost) => distanceCost + waitingCost;
  // rushPercent opsional (tarif jam sibuk): menambah persen pada TARIF PER KM (bukan pada waktu tunggu).
  // Tarif efektif dibulatkan ke rupiah penuh, jadi jarak di layar x tarif efektif = biaya jarak total.
  function calculateFare({ distanceKm, returnKm, tripType, waitingHours, rushPercent }) {
    const pct = rushPercent > 0 ? rushPercent : 0, billable = billableDistance(distanceKm, tripType, returnKm);
    const distanceCost = Math.round(billable * CONFIG.pricing.pricePerKm);
    const ratePerKm = pct ? Math.round(CONFIG.pricing.pricePerKm * (1 + pct / 100)) : CONFIG.pricing.pricePerKm;
    const rushSurcharge = pct ? Math.round(billable * ratePerKm) - distanceCost : 0;
    const waitingCost = calculateWaitingCost(waitingHours);
    return { distanceKm, billableDistanceKm: billable, distanceCost, rushPercent: pct, ratePerKm, rushSurcharge, waitingCost,
      estimatedTotal: calculateTotalFare(distanceCost + rushSurcharge, waitingCost) };
  }
  const formatRupiah = (n) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })
      .format(n).replace(/\s/g, "");
  return { calculateDistanceCost, calculateWaitingCost, calculateTotalFare, calculateFare, formatRupiah };
})();
if (typeof module !== "undefined") module.exports = PricingService;
