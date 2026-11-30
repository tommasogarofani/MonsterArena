import { Battle } from "./battle.mjs";
import { BattleParty } from "./battle-party.mjs";
import { BattleContext } from "./battle-context.mjs";
import { EntityMonsterInterface } from "../entities/monster.mjs";


export class BattleActionError extends Error
{
}



export class BattleSystem
{
  #battle;

  constructor(battle)
  {
    if (!(battle instanceof Battle))
      throw new TypeError("Invalid battle data.");

    this.#battle = battle;
  }

  execute(ability, casters, targets)
  {
    try {
      const contexts = this.#createContexts(ability, casters, targets);
      this.#validateContexts(contexts);
      this.#performContexts(contexts);
      return contexts;
    }
    catch (error) {
      if (error instanceof BattleActionError) {
        this.#battle.notifyActionPerformFail([]);
      }

      throw error;
    }
  }

  executeTurn(ability)
  {
    const players = this.#battle.players;
    const monsters = this.#battle.monsters;

    if (!players || !monsters || players.defeated() || monsters.defeated())
      throw new BattleActionError("This battle cannot accept any more actions.");

    const player = players.members[0];
    let playerContexts;

    try {
      const playerAbility = player.getAbility(ability);

      if (!playerAbility)
        throw new BattleActionError(`${player.name} cannot use "${ability}".`);

      const targets = playerAbility.name === "heal" ? players : monsters;
      playerContexts = this.#createContexts(playerAbility, players, targets);
      this.#validateContexts(playerContexts);
    }
    catch (error) {
      if (error instanceof BattleActionError)
        this.#battle.notifyActionPerformFail([]);

      throw error;
    }

    const turn = this.#battle.turn;
    const monstersAtTurnStart = monsters.members.filter(monster => monster.isAlive());

    this.#battle.notifyTurnStart(turn);
    this.#performContexts(playerContexts);

    if (!players.defeated())
    {
      const remainingMonsters = monstersAtTurnStart.filter(monster => monster.isAlive());

      if (remainingMonsters.length > 0)
      {
        const monsterContexts = this.#createContexts(
          "attack",
          new BattleParty(remainingMonsters),
          players
        );
        this.#validateContexts(monsterContexts);
        this.#performContexts(monsterContexts);
        playerContexts.push(...monsterContexts);
      }
    }

    this.#battle.notifyTurnEnd(turn);
    this.#battle.advanceTurn();

    return playerContexts;
  }

  validate(context)
  {
    const { action, casters, targets } = context;

    if (casters.members.some(caster => !caster.isAlive()))
      throw new BattleActionError("A defeated entity cannot act.");

    for (const requirement of action.requirements) {
      if (!requirement.verify(casters.members, targets.members)) {
        throw new BattleActionError(
          requirement.failureMessage ?? `Requirements not met for "${action.name}".`
        );
      }
    }
  }

  resolve(context)
  {
    const { action, casters, targets } = context;
    const participants = [...new Set([...casters.members, ...targets.members])];
    const before = new Map(participants.map(entity => [entity, {
      hp: entity.stats.hp.value,
      mp: entity.stats.mp.value
    }]));

    for (const caster of casters.members) {
      caster.damage(action.costRequirements.stats.hp.value);
      caster.spend(action.costRequirements.stats.mp.value);
    }

    for (const effect of action.effects) {
      effect.execute(casters.members, targets.members);
    }

    context.results = participants.map(entity =>
    {
      const initial = before.get(entity);

      return {
        entity,
        hpDelta: entity.stats.hp.value - initial.hp,
        mpDelta: entity.stats.mp.value - initial.mp
      };
    });

    const targetMembers = targets.members;
    const eliminatedTargets = targetMembers.filter(target => !target.isAlive());

    if (eliminatedTargets.length > 0)
    {
      const targetTeamDefeated = targetMembers.every(target => !target.isAlive());
      const targetsAreMonsters = eliminatedTargets[0] instanceof EntityMonsterInterface;

      if (targetsAreMonsters) {
        this.#battle.notifyMonstersDefeat(eliminatedTargets);
        if (targetTeamDefeated)
          this.#battle.notifyMonstersTeamDefeat();
      }
      else {
        this.#battle.notifyPlayersDefeat(eliminatedTargets);
        if (targetTeamDefeated)
          this.#battle.notifyPlayersTeamDefeat();
      }
    }
  }

  #createContexts(ability, casters, targets)
  {
    const casterParty = BattleParty.validate(casters);
    const targetParty = BattleParty.validate(targets);

    return casterParty.members.map(caster =>
    {
      const selectedAbility = caster.getAbility(ability);

      if (!selectedAbility)
        throw new BattleActionError(`${caster.name} cannot use "${ability}".`);

      return new BattleContext(
        this.#battle,
        new BattleParty([caster]),
        targetParty,
        selectedAbility
      );
    });
  }

  #validateContexts(contexts)
  {
    for (const context of contexts) {
      this.validate(context);
    }
  }

  #performContexts(contexts)
  {
    for (const context of contexts) {
      this.resolve(context);
    }

    this.#battle.notifyActionPerform(contexts);
  }
}
