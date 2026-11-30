import { EntityStats } from "../entities/entity-stats.mjs";
import { EntityInterface } from "../entities/entity.mjs";



export class BattleParty
{
  #members;

  constructor(members = [])
  {
    this.#members = new Set();
    this.add(...members);
  }

  get members() {
    return [...this.#members];
  }

  get size() {
    return this.#members.size;
  }

  has(entity) {
    return this.#members.has(entity);
  }

  add(...members)
  {
    if (!this.constructor.isValid(members))
      throw new TypeError("Battle party members must be instances of EntityInterface.");

    members.forEach(entity => this.#members.add(entity));

    return this;
  }

  remove(entity) {
    return this.#members.delete(entity);
  }

  static isValid(members) {
    return Array.isArray(members) && members.length > 0 && members.every(m => m instanceof EntityInterface);
  }

  static validate(members)
  {
    return members instanceof this.constructor
      ? members
      : new this.constructor(Array.isArray(members) ? members : [members])
    ;
  }

  defeated() {
    return this.#members.size === 0 || this.members.every(m => !m.isAlive());
  }

  filter(predicate) {
    return this.members.filter(predicate);
  }

  find(predicate) {
    return this.members.find(predicate);
  }

  clear() {
    this.#members.clear();
    return this;
  }

  [Symbol.iterator]() {
    return this.#members.values();
  }
}
