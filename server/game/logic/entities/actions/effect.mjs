import { StatisticRange } from "../../stats/stats.mjs";



export class AbilityEffectInterface
{
  execute(casters, targets)
  {
    if (!Array.isArray(casters) || !Array.isArray(targets))
      throw new TypeError("Ability effects require caster and target arrays.");

    return this;
  }
}



export class EffectAmountedInterface extends AbilityEffectInterface
{
  #range;

  constructor(amount) {
    super();
    this.#range = new StatisticRange(amount);
  }

  get amount() {
    const [min, max] = this.#range.value;
    return Math.round(Math.random() * (max - min) + min);
  }

  execute(casters, targets) {
    return super.execute(casters, targets);
  }
}



export class EffectHeal extends EffectAmountedInterface
{
  execute(casters, targets)
  {
    super.execute(casters, targets);
    targets.forEach(t => t.heal(this.amount));
    return this;
  }
}



export class EffectDamage extends EffectAmountedInterface
{
  execute(casters, targets)
  {
    super.execute(casters, targets);
    targets.forEach(t => t.damage(this.amount));
    return this;
  }
}



export class EffectRestoreMana extends EffectAmountedInterface
{
  execute(casters, targets)
  {
    super.execute(casters, targets);
    casters.forEach(c => c.regen(this.amount))
    return this;
  }
}
