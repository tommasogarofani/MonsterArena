import { EntityStats } from "../entity-stats.mjs";
import { BattleParty } from "../../battle/battle-party.mjs";



export class AbilityRequirementInterface
{
  verify(...argv) {
    return true;
  }
}



export class RequirementPredicateInterface extends AbilityRequirementInterface
{
  #predicate;
  #failureMessage;

  constructor(predicate, failureMessage = undefined)
  {
    super();
    if (typeof predicate !== "function")
      throw new TypeError("An Ability requirement must be a function.");
    if (failureMessage !== undefined && (typeof failureMessage !== "string" || !failureMessage.trim()))
      throw new TypeError("An Ability requirement failure message must be a non-empty string.");

    this.#predicate = predicate;
    this.#failureMessage = failureMessage;
  }

  get failureMessage() {
    return this.#failureMessage;
  }

  verify(casters, targets, ...argv) {
    return this.#predicate(casters, targets, ...argv);
  }
}



export class RequirementStatsInterface extends AbilityRequirementInterface
{
  #stats;

  constructor(stats) {
    super();
    this.stats = stats;
  }

  get stats() {
    return this.#stats;
  }

  set stats(stats)
  {
    if (!(stats instanceof EntityStats))
      throw new TypeError("Stat requirements must use EntityStats.");

    this.#stats = stats;
  }

  verify(...argv) {
    return true;
  }
}



export class RequirementStatsCost extends RequirementStatsInterface
{
  verify(casters) {
    return casters.every(c => c.stats.greaterThanOrEqual(this.stats));
  }
}



export class RequirementEntityListInterface extends AbilityRequirementInterface
{
  #entities;

  constructor(entities) {
    super();
    this.entities = entities;
  }

  get entities() {
    return this.#entities;
  }

  set entities(entities) {
    this.#entities = entities;
  }

  any(func, argv = undefined) {
    return this.entities.some(e => func(e, argv));
  }

  all(func, argv = undefined) {
    return this.entities.every(e => func(e, argv));
  }

  count(func, argv = undefined) {
    return this.entities.filter(e => func(e, argv)).length;
  }

  min(func, argv = undefined, n = 1) {
    return this.count(func, argv) >= n;
  }

  max(func, argv = undefined, n = 1) {
    return this.count(func, argv) <= n;
  }
}



export class RequirementParty extends RequirementEntityListInterface
{
  #party;

  constructor(party = new BattleParty()) {
    super(party.members);
    this.party = party;
  }

  get party() {
    return this.#party;
  }

  set party(party) {
    this.#party = BattleParty.validate(party);
  }
}
