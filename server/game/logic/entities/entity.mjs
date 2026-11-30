import { EntityStats } from "./entity-stats.mjs";
import { Ability } from "./actions/ability.mjs";



export class EntityInterface
{
  #name;
  #stats;
  #abilities;

  constructor(name, stats, abilities = []) {
    this.name = name;
    this.stats = stats;
    this.#abilities = new Map();
    this.addAbilities(abilities);
  }

  get name() {
    return this.#name;
  }

  get stats() {
    return this.#stats;
  }

  get abilities() {
    return [...this.#abilities.values()];
  }

  get actionNames() {
    return [...this.#abilities.keys()];
  }

  set name(name) {
    this.#name = name;
  }

  set stats(stats)
  {
    if (!(stats instanceof EntityStats))
      throw new TypeError("Entity stats must be an EntityStats instance.");

    this.#stats = stats;
  }

  addAbilities(abilities)
  {
    if (!Array.isArray(abilities))
      throw new TypeError("Entity abilities must be provided as an array.");

    abilities.forEach(action => this.addAbility(action));

    return this;
  }

  addAbility(ability)
  {
    if (!(ability instanceof Ability))
      throw new TypeError("Entity abilities must be Ability instances.");

    if (this.#abilities.has(ability.name))
      throw new Error(`${this.name} already has an action named "${ability.name}".`);

    this.#abilities.set(ability.name, ability);

    return this;
  }

  getAbility(name) {
    return this.#abilities.get(name instanceof Ability ? name.name : name);
  }

  hasAbility(name) {
    return this.#abilities.has(name instanceof Ability ? name.name : name);
  }

  isAlive() {
    return this.stats.hp.value > 0;
  }

  heal(amount) {
    this.stats.hp.add(amount);
  }

  damage(amount) {
    this.stats.hp.subtract(amount);
  }

  regen(amount) {
    this.stats.mp.add(amount);
  }

  spend(amount) {
    this.stats.mp.subtract(amount);
  }
}
