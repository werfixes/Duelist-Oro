// Сталий режим за фіксованого n. Невідомі значення залишаються null.
function estimate({life, resist, stacks, rate, regen, reserve}, bonus = 0) {
  const raw = stacks == null ? null : 400 * stacks;
  const peak = raw == null || resist == null ? null : raw * (100 - resist) / 100;
  const loss = rate === 0 ? 0 : peak == null || rate == null ? null : peak * rate;
  const recovery = regen == null ? null : regen + bonus;
  const net = recovery == null || loss == null ? null : recovery - loss;
  const limit = peak == null || recovery == null ? null : recovery / peak;
  const pause = peak == null || recovery == null ? null : recovery === 0 ? Infinity : peak / recovery;
  const margin = peak == null || life == null || reserve == null ? null : life - reserve - peak;
  return {raw, peak, loss, recovery, net, limit, pause, margin};
}
