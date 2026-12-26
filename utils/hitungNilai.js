// Bobot dalam persen, bisa diubah lewat .env (totalnya harus 100)
function getWeights() {
  const weights = {
    tugas: Number(process.env.WEIGHT_TUGAS ?? 30),
    uts: Number(process.env.WEIGHT_UTS ?? 30),
    uas: Number(process.env.WEIGHT_UAS ?? 40),
  };
  if (weights.tugas + weights.uts + weights.uas !== 100) {
    throw new Error('Total bobot nilai di .env harus 100');
  }
  return weights;
}

// Dihitung dalam satuan bilangan bulat agar pembulatan 2 desimal tepat
function hitungNilaiAkhir({ tugas, uts, uas }) {
  const w = getWeights();
  const cents = (value) => Math.round(value * 100);
  const total = cents(tugas) * w.tugas + cents(uts) * w.uts + cents(uas) * w.uas;
  return Math.round(total / 100) / 100;
}

module.exports = { getWeights, hitungNilaiAkhir };
