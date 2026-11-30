import * as GamePlayers from "../entities/player.mjs";
import * as GameMonsters from "../entities/monster.mjs";
import * as GameObservers from "./observers.mjs";
import { BattleParty } from "./battle-party.mjs";



export class Battle
{
  #turn;
  #teams;
  #observers;

  constructor(players, monsters, turn = 0) {
    this.teams = [ players, monsters ];
    this.#turn = Number.isInteger(Number(turn)) && Number(turn) >= 0 ? Number(turn) : 0;
    this.#observers = [];
  }

  get turn() {
    return this.#turn;
  }

  get teams() {
    return [...this.#teams];
  }

  set teams(teams)
  {
    if (!Array.isArray(teams) || teams.length !== 2)
      throw new TypeError("Battle teams must be BattleParty[2]");

    this.#teams = teams.map(team => BattleParty.validate(team));
  }

  get players() {
    return this.teams.find(t => t.members[0] instanceof GamePlayers.EntityPlayerInterface);
  }

  get monsters() {
    return this.teams.find(t => t.members[0] instanceof GameMonsters.EntityMonsterInterface);
  }

  advanceTurn() {
    this.#turn++;
    return this;
  }

  replaceMonsters(monsters) {
    this.monsters.clear().add(...BattleParty.validate(monsters).members);
    return this;
  }

  registerObserver(observer)
  {
    if (!(observer instanceof GameObservers.BattleObserverInterface))
      throw new TypeError("Observer must be of type BattleObserverInterface");

    this.#observers.push(observer);
    return this;
  }

  clearObservers() {
    this.#observers = [];
    return this;
  }

  notifyActionPerformFail(contexts) {
    this.#observers.forEach(o => o.onActionPerformFail(contexts));
    return this;
  }

  notifyActionPerform(contexts) {
    this.#observers.forEach(o => o.onActionPerform(contexts));
    return this;
  }

  notifyTurnStart(turn) {
    this.#observers.forEach(o => o.onTurnStart(turn));
    return this;
  }

  notifyTurnEnd(turn) {
    this.#observers.forEach(o => o.onTurnEnd(turn));
    return this;
  }

  notifyMonstersDefeat(monsters) {
    this.#observers.forEach(o => o.onMonstersDefeat(monsters));
    return this;
  }

  notifyPlayersDefeat(players) {
    this.#observers.forEach(o => o.onPlayersDefeat(players));
    return this;
  }

  notifyMonstersTeamDefeat() {
    this.#observers.forEach(o => o.onMonstersTeamDefeat());
    return this;
  }

  notifyPlayersTeamDefeat() {
    this.#observers.forEach(o => o.onPlayersTeamDefeat());
    return this;
  }
}