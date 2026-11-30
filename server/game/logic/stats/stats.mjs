export class StatisticInterface
{
  #data;

  constructor(data)
  {
    if (!this.valid(data))
      throw new Error(`Invalid data provided: data = ${data}`);

    this.data = data;
  }

  get data() {
    return this.#data;
  }

  set data(data) {
    this.#data = data;
  }

  get value() {
    throw new Error("Method can't be used in the abstraction");
  }

  valid(data = this.data) {
    return this.constructor.valid(data);
  }

  static valid(data) {
    return true;
  }

  clone() {
    return new this.constructor(this.data);
  }

  createFrom(data)
  {
    const classes = [StatisticScalar, StatisticRange];

    for (const c of classes)
    {
      if (data instanceof c)
        return data;

      if (c.valid(data))
        return new c(data);
    }
    
    return undefined;
  }

  merge(stat, func = (a, b) => undefined) {
    return this;
  }

  sum(stat) {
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
}












export class StatisticScalar extends StatisticInterface
{
  get value() {
    return this.data;
  }

  static valid(data) {
    return Number.isFinite(data);
  }

  merge(stat, func = (a, b) => (a + b) / 2) {
    const safeStat = stat instanceof this.constructor ? stat : new this.constructor(stat);
    this.data = func(this.data, safeStat.data);
    return this;
  }

  sum(stat) {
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
}












export class StatisticRange extends StatisticInterface
{
  constructor(data)
  {
    const safeData = StatisticScalar.valid(data)
      ? [data, data]
      : this.constructor.valid(data)
        ? [...data]
        : null
    ;

    if (!safeData)
      throw new TypeError(`Invalid range data provided: data = ${data}`);
  
    super(safeData.sort((a, b) => a - b));
  }

  get value() {
    return this.data;
  }

  static valid(data) {
    return Array.isArray(data) && data.length === 2 && data.every(Number.isFinite);
  }

  merge(stat, func = (a, b) => (a + b) / 2)
  {
    const safeStat = stat instanceof this.constructor ? stat : new this.constructor(stat);

    for (let k in this.data) {
      this.data[k] = func(this.data[k], safeStat.data[k]);
    }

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
}
