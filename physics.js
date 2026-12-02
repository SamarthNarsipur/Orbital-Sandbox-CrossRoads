const BODY_TYPES = {
    asteroid: {
        name: "Asteroid", 
        mass: 1,
        radius: 3,
        color: "#94a3b8",
        glow: "rgba(148, 163, 184, 0.3)",
        isBlackHole: false
    },
    planet: {
        name: "Planet",
        mass: 30,
        radius: 7,
        color: "#38bdf8",
        glow: "rgba(56, 189, 248, 0.45)",
        isBlackHole: false
    },

    star: {
        name: "Star",
        mass: 1200,
        radius: 16,
        color: "#facc15",
        glow: "rgba(250, 204, 21, 0.65)",
        isBlackHole: false
    },

    blackhole: {
        name: "Black Hole",
        mass: 6000,
        radius: 11,
        color: "#020617",
        glow: "rgba(168, 85, 247, 0.85)",
        isBlackHole: true 
    }
};


class Body {
    constructor(x, y, vx, vy, typeKey = "planet", customProps = {}) {
        const template = BODY_TYPES[typeKey] || BODY_TYPES.planet;

        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;

        this.ax = 0;
        this.ay = 0;

        this.type = typeKey;
        this.name = customProps.name || template.name;
        this.mass = customProps.mass !== undefined ? customProps.mass : template.mass;
        this.radius = customProps.radius !== undefined
         ? customProps.radius
         : template.radius;
        this.color = customProps.color || template.color;
        this.glow = customProps.glow || template.glow;
        this.isBlackHole = customProps.isBlackHole !== undefined ? customProps.isBlackHole : template.isBlackHole;

        this.trail = [];
        this.alive = true;
    }


    recordTrail(maxLength) {
        if (maxLength <= 0) {
            this.trail = [];
            return;
        }
        this.trail.push({x: this.x, y: this.y });
        while (this.trail.length > maxLength) {
            this.trail.shift();
        }
    }
}

class PhysicsEngine {
    constructor() {
        this.G = 1.0;
        this.softening = 4.0;
        this.mergeOnCollision = true;
        this.simTime = 0;
    }

    computeAccelerations(bodies) {
        for (let i = 0; i < bodies.length; i++) {
            bodies[i].ax = 0;
            bodies[i].ay = 0;
        }

        const eps2 = this.softening * this.softening;

        for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            if (!a.alive) continue;

            for (let j = i + 1; j < bodies.length; j++) {
                const b = bodies[j];
                if (!b.alive) continue;

                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const distSq = dx * dx + dy * dy + eps2;
                const dist = Math.sqrt(distSq);


                const forceOverDist = (this.G * a.mass * b.mass) / (distSq * dist);

                const fx = forceOverDist * dx;
                const fy = forceOverDist * dy;

                a.ax += fx / a.mass;
                a.ay += fy / a.mass;

                b.ax -= fx / b.mass;
                b.ay -= fy / b.mass;
            }
        }
    }

    handleCollisions(bodies) {
        if (!this.mergeOnCollision) return bodies;

        for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            if (!a.alive) continue;

            for (let j = i + 1; j < bodies.length; j++) {
                const b = bodies[j];
                if (!b.alive) continue;

                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);

                if (dist < (a.radius + b.radius) * 0.85) {
                    const totalMass = a.mass + b.mass;


                    const newVx = (a.mass * a.vx + b.mass * b.vx) / totalMass;
                    const newVy = (a.mass * a.vy + b.mass * b.vy) / totalMass;


                    const newX = (a.mass * a.x + b.mass * b.x) / totalMass;
                    const newY = (a.mass * a.y + b.mass * b.y) / totalMass;

                    
                    const survivor = a.mass >= b.mass ? a : b;
                    const absorbed = a.mass >= b.mass ? b : a;

                    survivor.x = newX;
                    survivor.y = newY;
                    survivor.vx = newVx;
                    survivor.vy = newVy;
                    survivor.mass = totalMass;


                    if (!survivor.isBlackHole) {
                        survivor.radius = Math.min(36, Math.cbrt(Math.pow(survivor.radius, 3) + Math.pow(absorbed.radius, 3)));
                    } else {
                        survivor.radius = Math.min(28, survivor.radius + 0.4);
                    }

                    if (!survivor.isBlackHole && survivor.type === "planet" && survivor.mass >= 800) {
                      survivor.type = "star";
                      survivor.color = BODY_TYPES.star.color;
                      survivor.glow = BODY_TYPES.star.glow;
                    }

                    if (!survivor.isBlackHole && survivor.type === "star" && survivor.mass >= 4500) {
                       survivor.type = "blackhole";
                       survivor.isBlackHole = true;
                       survivor.color = BODY_TYPES.blackhole.color;
                       survivor.glow = BODY_TYPES.blackhole.glow;
                       survivor.radius = 12; 
                    }

                    absorbed.alive = false; 
                    if (!a.alive) break;
                    }
                }

            }

            return bodies.filter((b) => b.alive);
        }

        step(bodies, dt, maxTrailLength, substeps = 4) {
            const subDt = dt / substeps;
            this.computeAccelerations(bodies);

            for (let s = 0; s < substeps; s++) {
                for (let i = 0; i < bodies.length; i++) {
                    const b = bodies[i];
                    b.vx += 0.5 * b.ax * subDt;
                    b.vy += 0.5 * b.ay * subDt;
                    b.x += b.vx * subDt;
                    b.y += b.vy * subDt;
                }


                this.computeAccelerations(bodies);

                for (let i = 0; i < bodies.length; i++) {
                    const b = bodies[i];
                    b.vx += 0.5 * b.ax * subDt;
                    b.vy += 0.5 * b.ay * subDt;
                }

                bodies = this.handleCollisions(bodies);
                this.computeAccelerations(bodies);
            }

            this.simTime += dt * 0.02;

            for (let i = 0; i < bodies.length; i++) {
                bodies[i].recordTrail(maxTrailLength);
            }

            return bodies;
        }

        calculateTotalEnergy(bodies) {
            let kinetic = 0;
            let potential = 0;

            for (let i = 0; i < bodies.length; i++) {
                const a = bodies[i];
                const vSq = a.vx * a.vx + a.vy * a.vy;
                kinetic += 0.5 * a.mass * vSq;


                for (let j = i + 1; j < bodies.length; j++) {
                    const b = bodies[j];
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;

                    const dist = Math.sqrt(
                        dx * dx + dy * dy +
                        this.softening * this.softening
                    );

                    potential -= (this.G * a.mass * b.mass) / dist;
                }
            }

            return kinetic + potential;
        }
    }

