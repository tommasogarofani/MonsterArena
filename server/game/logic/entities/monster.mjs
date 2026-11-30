import { EntityInterface } from "./entity.mjs";
import { EntityStats } from "./entity-stats.mjs";
import { Ability } from "./actions/ability.mjs";
import * as GameEffects from "./actions/effect.mjs";



export const MONSTERS = [ MonsterSlime, MonsterGoblin, MonsterOrc ];



export class EntityMonsterInterface extends EntityInterface
{
  constructor(name, stats, damage) {
    super(name, stats, [
      new Ability({
        name: "attack",
        effects: [new GameEffects.EffectDamage(damage)]
      })
    ]);
  }
}



export class MonsterSlime extends EntityMonsterInterface
{
  constructor(name = "Slime") {
    super(name, new EntityStats(30), [5, 9]);
  }
}



export class MonsterGoblin extends EntityMonsterInterface
{
  constructor(name = "Goblin") {
    super(name, new EntityStats(50), [8, 13]);
  }
}



export class MonsterOrc extends EntityMonsterInterface
{
  constructor(name = "Orc") {
    super(name, new EntityStats(70), [11, 17]);
  }
}
