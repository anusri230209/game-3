// Defines level configurations and builds lane entities
import { Capstan } from './Capstan.js';
import { Barge } from './Barge.js';
import { Chain } from './Chain.js';
import { CurrentSystem } from './CurrentSystem.js';
import { Spotlight } from './Spotlight.js';
import { ElectricalSystem } from './ElectricalSystem.js';

export class LevelManager {
  createLevel(levelNumber) {
    if (levelNumber === 1) {
      const capstan = new Capstan({ id: 'A', label: 'UNIT A', x: 165, y: 360, haulDirection: 1 });
      const barge = new Barge({
        id: 'B1',
        x: 760,
        y: 332,
        width: 165,
        height: 58,
        dockX: 280,
        minX: 890
      });
      const chain = new Chain(capstan, barge);
      const current = new CurrentSystem({ baseForce: 34, amplitude: 10, frequency: 0.4 });

      return {
        levelNumber: 1,
        title: 'CAPSTAN TRAINING ROOM',
        objective: 'HAUL BARGE TO DOCK',
        lanes: [{ capstan, barge, chain, current, trenchY: 270, trenchHeight: 180 }],
        spotlight: new Spotlight({ enabled: false }),
        electrical: new ElectricalSystem({ enabled: false })
      };
    }

    // Level 2: Dual Relay Trench
    const capstanA = new Capstan({ id: 'A', label: 'UNIT A', x: 165, y: 235, haulDirection: 1 });
    const bargeA = new Barge({ id: 'B1', x: 760, y: 210, width: 155, height: 52, dockX: 275, minX: 890 });
    const chainA = new Chain(capstanA, bargeA);
    const currentA = new CurrentSystem({ baseForce: 46, amplitude: 16, frequency: 0.55, phase: 0 });

    const capstanB = new Capstan({ id: 'B', label: 'UNIT B', x: 165, y: 475, haulDirection: 1 });
    const bargeB = new Barge({ id: 'B2', x: 780, y: 450, width: 155, height: 52, dockX: 275, minX: 890 });
    const chainB = new Chain(capstanB, bargeB);
    const currentB = new CurrentSystem({ baseForce: 52, amplitude: 18, frequency: 0.65, phase: 1.8 });

    return {
      levelNumber: 2,
      title: 'DUAL RELAY TRENCH',
      objective: 'DOCK BOTH BARGES',
      lanes: [
        { capstan: capstanA, barge: bargeA, chain: chainA, current: currentA, trenchY: 155, trenchHeight: 160 },
        { capstan: capstanB, barge: bargeB, chain: chainB, current: currentB, trenchY: 395, trenchHeight: 160 }
      ],
      spotlight: new Spotlight({ enabled: true, x: 560, y: 60, speed: 0.52, coneHalfAngle: 0.36 }),
      electrical: new ElectricalSystem({ enabled: true, cycleDuration: 10.5, warnDuration: 2.5, surgeDuration: 2.2 })
    };
  }
}
