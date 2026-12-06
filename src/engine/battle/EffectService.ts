import {BattleService} from './BattleService';
import IBattle from './IBattle';
import {IdentifiedCharacter} from './ICharacter';
import {EffectType, IStatusEffect, ITargetedAmountEffect} from './IEffect';
import {nextInt} from './Random';
import StatusService from './StatusService';

export default class EffectService {

  // this is effectively a "factory" that executes a function based on the effect's effectType enum
  public static activate(battle: IBattle): IBattle {
    if (!battle.activeEffect) { return battle; }
    switch (battle.activeEffect.effectType) {

      case EffectType.DAMAGE_TARGET: {
        const aimed = EffectService.pickRandomTarget(battle, battle.activeEffect);
        return EffectService.damage(aimed, aimed.activeEffect as ITargetedAmountEffect);
      }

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
   * A hit marked for a random enemy picks one of the living enemies now, as it
   * lands, using the battle's seed so history replays the same way. The same
   * enemy can be picked by several hits.
   */
  private static pickRandomTarget(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (!effect.randomTarget || effect.targetId !== undefined) { return battle; }
    const enemies = BattleService.livingEnemies(battle);
    if (!enemies.length) { return battle; }
    const [index, seed] = nextInt(battle.seed, enemies.length);
    return {...battle, activeEffect: {...effect, targetId: enemies[index].id}, seed};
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

    // a status the hit carries, such as an arrow's poison, lands with it
    const hitCharacter = effect.onHit && newCharacter.health > 0
      ? StatusService.add(newCharacter, effect.onHit.status, effect.onHit.amount)
      : newCharacter;
    const resolved = {...this.updateCharacter(battle, hitCharacter), activeEffect: {...effect, blocked, dealt: damage}};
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
