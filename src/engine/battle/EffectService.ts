import {BattleService} from './BattleService';
import IBattle from './IBattle';
import {IdentifiedCharacter} from './ICharacter';
import {EffectType, IStatusEffect, ITargetedAmountEffect} from './IEffect';
import StatusService from './StatusService';

export default class EffectService {

  // this is effectively a "factory" that executes a function based on the effect's effectType enum
  public static activate(battle: IBattle): IBattle {
    if (!battle.activeEffect) { return battle; }
    switch (battle.activeEffect.effectType) {

      case EffectType.DAMAGE_TARGET:
        return EffectService.damage(battle, battle.activeEffect);

      case EffectType.HEAL_TARGET:
        return EffectService.heal(battle, battle.activeEffect);

      case EffectType.BLOCK_TARGET:
        return EffectService.block(battle, battle.activeEffect);

      case EffectType.APPLY_STATUS:
        return EffectService.applyStatus(battle, battle.activeEffect);

      case EffectType.DRAW_EFFECT:
        return BattleService.draw(battle);

      case EffectType.FORESIGHT:
        return {...battle, foresight: true};

      // these are dummy testing effects that do nothing
      case EffectType.UN_TARGETED:
      case EffectType.TARGETED:
      default:
        return battle;
    }
  }

  /**
   * Attacks are changed by the attacker's Weak and the target's Vulnerable, then
   * block soaks up damage first; whatever is left comes off health. Damage that
   * ignores block (poison) skips all of that.
   */
  private static damage(
    battle: IBattle,
    effect: ITargetedAmountEffect,
  ): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }
    const source = effect.sourceId === undefined ? undefined : battle.characterMap[effect.sourceId];
    if (effect.sourceId !== undefined && !BattleService.isAlive(source)) {
      return battle;
    }

    const amount = effect.ignoresBlock ? effect.amount : StatusService.attackDamage(effect.amount, source, target);
    const currentBlock = target.block || 0;
    const blocked = effect.ignoresBlock ? 0 : Math.min(currentBlock, amount);
    const damage = Math.min(amount - blocked, target.health);
    const newCharacter = {
      ...target,
      block: currentBlock - blocked,
      health: target.health - damage,
    };

    const resolved = {...this.updateCharacter(battle, newCharacter), activeEffect: {...effect, blocked, dealt: damage}};
    return BattleService.checkOutcome(resolved);
  }

  private static heal(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }

    const totalHealed = target.health + effect.amount;
    const health =  totalHealed < target.maxHealth ? totalHealed : target.maxHealth;
    const newCharacter = {
      ...target,
      health,
    };

    return {...this.updateCharacter(battle, newCharacter), activeEffect: {...effect, dealt: health - target.health}};
  }

  private static block(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }

    return this.updateCharacter(battle, {
      ...target,
      block: (target.block || 0) + effect.amount,
    });
  }

  private static applyStatus(battle: IBattle, effect: IStatusEffect): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }
    if (effect.sourceId !== undefined && !BattleService.isAlive(battle.characterMap[effect.sourceId])) {
      return battle;
    }

    return this.updateCharacter(battle, StatusService.add(target, effect.status, effect.amount));
  }

  private static updateCharacter(battle: IBattle, character: IdentifiedCharacter): IBattle {
    const characterMap = {
      ...battle.characterMap,
      [character.id]: character,
    };

    return {
      ...battle,
      characterMap,
    };
  }
}
