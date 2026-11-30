import { EntityStats } from "./entity-stats.mjs";
import { EntityInterface } from "./entity.mjs";
import { Ability } from "./actions/ability.mjs";
import { EffectDamage, EffectHeal, EffectRestoreMana } from "./actions/effect.mjs";
import {
  RequirementPredicateInterface,
  RequirementStatsCost
} from "./actions/requirement.mjs";



export class EntityPlayerInterface extends EntityInterface
{
  #kills;

  constructor(name, stats, abilities) {
    super(name, stats, abilities);
    this.kills = 0;
  }

  get kills() {
    return this.#kills;
  }

  set kills(kills) {
    this.#kills = Math.max(Math.floor(kills), 0);
  }
}



export class PlayerNormal extends EntityPlayerInterface
{
  constructor(name, stats = new EntityStats(100, 60))
  {
    super(name, stats, [
      new Ability({
        name: "attack",
        effects: [
          new EffectDamage([10, 18]),
          new EffectRestoreMana(5)
        ]
      }),
      new Ability({
        name: "magic",
        effects: [new EffectDamage([25, 35])],
        costRequirements: new RequirementStatsCost(new EntityStats(0, 15))
      }),
      new Ability({
        name: "heal",
        effects: [new EffectHeal([25, 35])],
        costRequirements: new RequirementStatsCost(new EntityStats(0, 20)),
        conditionRequirements: new RequirementPredicateInterface(
          casters => casters.every(caster => caster.stats.hp.value < caster.stats.mhp.value),
          "You already have full health."
        )
      })
    ]);
  }
}

export const PLAYERS = [ PlayerNormal ];
