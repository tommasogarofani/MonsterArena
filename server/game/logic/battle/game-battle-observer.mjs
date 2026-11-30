import { BattleObserverInterface } from "./observers.mjs";
import { Battle } from "./battle.mjs";
import { EntityPlayerInterface } from "../entities/player.mjs";


export class GameBattleObserver extends BattleObserverInterface
{
  #battle;
  #createMonster;
  #onRecord;
  #status;
  #message;
  #messages;

  constructor(battle, { createMonster, onRecord = () => {} })
  {
    super();

    if (!(battle instanceof Battle))
      throw new TypeError("Game observer requires a Battle instance.");

    if (typeof createMonster !== "function" || typeof onRecord !== "function")
      throw new TypeError("Game observer callbacks must be functions.");

    this.#battle = battle;
    this.#createMonster = createMonster;
    this.#onRecord = onRecord;
    this.#status = "playing";
    this.#message = `A ${battle.monsters.members[0].name} appears.`;
    this.#messages = [];
  }

  get status() {
    return this.#status;
  }

  get message() {
    return this.#message;
  }

  onTurnStart() {
    this.#messages = [];
    return this;
  }

  onTurnEnd()
  {
    if (this.#messages.length > 0) {
      this.#message = this.#messages.join(" ");
    }

    return this;
  }

  onActionPerform(contexts)
  {
    for (const context of contexts) {
      this.#messages.unshift(this.#formatAction(context));
    }

    this.#message = this.#messages.join(" ");
    return this;
  }

  onMonstersDefeat(monsters)
  {
    const player = this.#battle.players.members[0];
    player.kills += monsters.length;
    player.regen(monsters.length * 10);
    this.#onRecord(player);
    this.#messages.push(
      `${monsters.map(monster => monster.name).join(", ")} defeated. ` +
      `You recover ${monsters.length * 10} MP.`
    );

    return this;
  }

  onMonstersTeamDefeat()
  {
    const monster = this.#createMonster();
    this.#battle.replaceMonsters(monster);
    this.#messages.push(`A new ${monster.name} appears.`);
    return this;
  }

  onPlayersDefeat(players)
  {
    this.#messages.push(`${players.map(player => player.name).join(", ")} defeated.`);
    return this;
  }

  onPlayersTeamDefeat()
  {
    this.#status = "lost";
    this.#onRecord(this.#battle.players.members[0]);
    return this;
  }

  #formatAction(context)
  {
    const caster = context.casters.members[0];
    const casterResult = context.results.find(result => result.entity === caster);
    const isPlayer = caster instanceof EntityPlayerInterface;

    if (isPlayer && context.action.name === "heal") {
      return `${caster.name} recovers ${Math.max(casterResult.hpDelta, 0)} HP.`;
    }

    const targetResult = context.results.find(
      result => !context.casters.has(result.entity)
    );

    if (!targetResult)
      throw new Error("Could not find the action target in its results.");

    const target = targetResult.entity;
    const damage = Math.max(-targetResult.hpDelta, 0);

    if (isPlayer)
    {
      const mana = Math.max(casterResult.mpDelta, 0);
      const recovery = context.action.name === "attack" && mana > 0
        ? ` and recovers ${mana} MP`
        : ""
      ;

      return `${caster.name} hits ${target.name} for ${damage} damage${recovery}.`;
    }

    return `${caster.name} hits ${target.name} for ${damage} damage.`;
  }
}
