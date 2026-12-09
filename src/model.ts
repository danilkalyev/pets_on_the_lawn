export interface PetState { name: string; hunger: number; joy: number; energy: number; coins: number; lastUpdate: number; }
export type Action = 'feed' | 'play' | 'rest' | 'explore';
const clamp = (n: number) => Math.max(0, Math.min(100, n));
export class Pet {
  constructor(public state: PetState) {}
  static create(name: string): Pet { return new Pet({name, hunger: 75, joy: 75, energy: 75, coins: 3, lastUpdate: Date.now()}); }
  advance(): void { const elapsed = Math.max(0, Math.floor((Date.now() - this.state.lastUpdate) / 3600000)); const hours = Math.min(48, elapsed); if (!hours) return; this.state.hunger = clamp(this.state.hunger - hours * 3); this.state.joy = clamp(this.state.joy - hours * 2); this.state.energy = clamp(this.state.energy - hours); this.state.lastUpdate += elapsed * 3600000; }
  act(action: Action): string { const s = this.state; this.advance();
    if (action === 'feed') { if (s.coins < 1) return 'Монет не хватает. Отправься на прогулку!'; if (s.hunger >= 100) return 'Питомец уже сыт!'; s.coins--; s.hunger = clamp(s.hunger + 25); return 'Вкусно! Питомец сыт и доволен.'; }
    if (action === 'play') { if (s.energy < 15) return 'Питомец устал. Дай ему отдохнуть.'; s.energy -= 15; s.joy = clamp(s.joy + 25); s.hunger = clamp(s.hunger - 8); return 'Вот это веселье!'; }
    if (action === 'rest') { s.energy = clamp(s.energy + 30); return 'Питомец немного отдохнул.'; }
    if (s.energy < 10) return 'Для прогулки нужно немного энергии.'; s.energy -= 10; s.coins += 2; s.joy = clamp(s.joy + 5); return 'На прогулке нашлись две монетки!';
  }
}

