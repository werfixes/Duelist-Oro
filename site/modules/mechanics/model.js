// Числа шкоди до захисту, частоти за повне вікно з простоями.
function estimate(x, resistance) {
  const known = (...args) => args.every(Number.isFinite);
  const n = x.oro ? x.n : 0;
  const out = {n, self: known(n) ? 400*n : null};
  if (known(x.aps,x.speed,x.factor))
    out.rate = x.aps * (1+x.speed/100) * x.factor;
  if (known(x.lo,x.hi) && x.lo > x.hi) return {...out,error:'Мінімум більший за максимум.'};
  if (!known(x.lo,x.hi,x.skill,x.inc,x.more,x.crit,x.bonus,x.fire,n)) return out;
  const raw = (x.lo+x.hi)/2 * x.skill * (1+x.inc/100) * x.more * (1+.15*n);
  const expected = raw * (1+x.crit*x.bonus/10000);
  const fire = expected * (x.fire/100+.12*n);
  const other = expected * (1-x.fire/100);
  out.raw = fire+other;
  if (fire && !known(resistance,x.pen) || other && !known(x.loss)) return out;
  const effective = fire ? resistance-Math.min(Math.max(0,resistance),x.pen) : 0;
  out.hit = fire*(1-effective/100) + (other ? other*(1-x.loss/100) : 0);
  if (!known(x.uses,x.hits)) return out;
  out.direct = out.hit*x.uses*x.hits;
  if (!fire || x.uptime===0) out.burn=0;
  else if (known(x.seed,x.uptime)) out.burn=.2*x.seed*(1-resistance/100)*x.uptime/100;
  if (known(out.burn)) out.total=out.direct+out.burn;
  return out;
}
if (typeof module !== 'undefined') module.exports = estimate;
