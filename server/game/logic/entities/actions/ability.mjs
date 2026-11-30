import { EntityStats } from "../entity-stats.mjs";
import * as GameBattleAbilityEffects from "./effect.mjs";
import * as GameBattleAbilityRequirements from "./requirement.mjs";



export class Ability
{
  #name;
  #effects;
  #costRequirements;
  #conditionRequirements;

  constructor({
    name,
    effects = [],
    costRequirements = new GameBattleAbilityRequirements.RequirementStatsCost(new EntityStats()),
    conditionRequirements = []
  } = {}) {
    this.name = name;
    this.effects = effects;
    this.costRequirements = costRequirements;
    this.conditionRequirements = conditionRequirements;
  }

  get name() {
    return this.#name;
  }

  get effects() {
    return [...this.#effects];
  }

  get costRequirements() {
    return this.#costRequirements;
  }

  get conditionRequirements() {
    return [...this.#conditionRequirements];
  }

  get requirements() {
    return [this.costRequirements, ...this.conditionRequirements];
  }

  set name(name)
  {
    if (typeof name !== "string" || !name.trim())
      throw new TypeError("An Ability needs a non-empty name.");

    this.#name = name;
  }

  set effects(effects)
  {
    if (!Array.isArray(effects) || !effects.every(effect => effect instanceof GameBattleAbilityEffects.AbilityEffectInterface))
      throw new TypeError("Ability effects must be Ability effects.");

    this.#effects = [...effects];
  }

  set costRequirements(costRequirements)
  {
    if (!(costRequirements instanceof GameBattleAbilityRequirements.RequirementStatsCost))
      throw new TypeError("Ability stats must be an RequirementStatsCost.");

    this.#costRequirements = costRequirements;
  }

  set conditionRequirements(requirements)
  {
    const list = Array.isArray(requirements) ? requirements : [requirements];

    if (!list.every(requirement => requirement instanceof GameBattleAbilityRequirements.AbilityRequirementInterface))
      throw new TypeError("Ability conditions must be Ability requirements.");

    this.#conditionRequirements = list;
  }
}
