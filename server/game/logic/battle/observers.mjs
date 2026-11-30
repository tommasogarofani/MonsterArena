export class ObserverInterface
{

}


export class BattleObserverInterface extends ObserverInterface
{
  onActionPerformFail(contexts) {
    return this;
  }

  onActionPerform(contexts) {
    return this;
  }

  onTurnStart(turn) {
    return this;
  }

  onTurnEnd(turn) {
    return this;
  }

  onMonstersDefeat(monsters) {
    return this;
  }

  onPlayersDefeat(players) {
    return this;
  }

  onMonstersTeamDefeat() {
    return this;
  }

  onPlayersTeamDefeat() {
    return this;
  }
}
