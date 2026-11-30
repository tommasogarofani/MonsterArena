import * as GameStats from "../stats/stats.mjs";



export class EntityStats
{
  #hp;
  #mp;
  #mhp;
  #mmp;
  #stats;

  constructor(mhp = 0, mmp = 0, hpratio = 1, mpratio = 1)
  {
    this.#mhp = new GameStats.StatisticScalar(Math.max(Math.round(mhp), 0));
    this.#mmp = new GameStats.StatisticScalar(Math.max(Math.round(mmp), 0));
    this.#hp = new GameStats.StatisticScalar(Math.min(this.mhp.value, Math.max(Math.round(mhp * hpratio), 0)));
    this.#mp = new GameStats.StatisticScalar(Math.min(this.mmp.value, Math.max(Math.round(mmp * mpratio), 0)));

    this.#stats = [this.#mhp, this.#mmp, this.#hp, this.#mp];
  }

  get mhp() {
    return this.#mhp;
  }

  get mmp() {
    return this.#mmp;
  }

  get hp() {
    return this.#hp;
  }

  get mp() {
    return this.#mp;
  }

  set mhp(mhp) {
    this.#mhp.data = Math.max(mhp, 0);
  }

  set mmp(mmp) {
    this.#mmp.data = Math.max(mmp, 0);
  }

  set hp(hp) {
    this.#hp.data = Math.min(this.mhp.value, Math.max(hp, 0));
  }

  set mp(mp) {
    this.#mp.data = Math.min(this.mmp.value, Math.max(mp, 0));
  }

  merge(stat, func = (a, b) => (a + b) / 2)
  {
    for (const k in this.#stats) {
      this.#stats[k].merge(stat.#stats[k], func);
    }

    // Re-clamping
    this.hp = this.hp.value;
    this.mp = this.mp.value;
    return this;
  }

  add(stat) {
    return this.merge(stat, (a, b) => a + b); 
  }

  subtract(stat) {
    return this.merge(stat, (a, b) => a - b);
  }

  multiply(stat) {
    return this.merge(stat, (a, b) => a * b);
  }

  divide(stat) {
    return this.merge(stat, (a, b) => a / b);
  }

  exponentiate(stat) {
    return this.merge(stat, (a, b) => a ** b);
  }

  greaterThan(stat) {
    return this.#stats.every((s, k) => s.value > stat.#stats[k].value);
  }

  greaterThanOrEqual(stat) {
    return this.#stats.every((s, k) => s.value >= stat.#stats[k].value);
  }

  lessThan(stat) {
    return this.#stats.every((s, k) => s.value < stat.#stats[k].value);
  }

  lessThanOrEqual(stat) {
    return this.#stats.every((s, k) => s.value <= stat.#stats[k].value);
  }
}
