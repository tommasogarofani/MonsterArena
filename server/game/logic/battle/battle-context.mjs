import { Battle } from "./battle.mjs";
import { BattleParty } from "./battle-party.mjs";
import { Ability } from "../entities/actions/ability.mjs";



export class BattleContext
{
  #battle;
  #casters;
  #targets;
  #action;
  #results;

  constructor(battle, casters, targets, action)
  {
    this.battle = battle;
    this.casters = casters;
    this.targets = targets;
    this.action = action;
    this.#results = [];
  }

  get battle() {
    return this.#battle;
  }

  set battle(battle)
  {
    if (!(battle instanceof Battle))
      throw new TypeError("Battle context requires a Battle instance.");

    this.#battle = battle;
  }

  get turn() {
    return this.battle.turn;
  }

  get casters() {
    return this.#casters;
  }

  set casters(casters) {
    this.#casters = BattleParty.validate(casters);
  }

  get targets() {
    return this.#targets;
  }

  set targets(targets) {
    this.#targets = BattleParty.validate(targets);
  }

  get action() {
    return this.#action;
  }

  set action(action)
  {
    if (!(action instanceof Ability))
      throw new TypeError("Battle context action must be an Ability.");

    this.#action = action;
  }

  get results() {
    return [...this.#results];
  }

  set results(results)
  {
    if (!Array.isArray(results))
      throw new TypeError("Battle context results must be an array.");

    this.#results = [...results];
  }
}
