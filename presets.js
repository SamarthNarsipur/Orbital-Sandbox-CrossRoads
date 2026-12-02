class PresetManager {
    static load(presetName, physics) {
        physics.simTime = 0;
        const G = physics.G;

        switch (presetName) {
            case "solar":
                return this.createSolarSystem(G);
                case "binary":
                    return this.createBinarySystem(G);
                    case "figure8":
                        return this.createFigureEight(G);
                        case "accretion":
                            return this.createAccretionDisk(G);
                            case "empty":
                                default:
                                    return [];
        }
    }


    static circularSpeed(G, centralMass, radius) {
        return Math.sqrt((G * centralMass) / radius);
    }

    static createSolarSystem(G) {
        const sunMass = 2200;
        const sun = new Body(0, 0, 0, 0, "star", {
            name: "Sun",
            mass: sunMass,
            radius: 20,
            color: "#facc15",
            glow: "rgba(250, 204, 21, 0.75)"
        });

        const planetConfigs = [
            { name: "Mercury", dist: 95, mass: 6, radius: 3.5, color: "#94a3b8", glow: "rgba(148, 163, 184, 0.35)" },
                {name: "Venus", dist: 145, mass: 16, radius: 5.5, color: "#fbbf24", glow: "rgba(251, 191, 36, 0.4)" },
                {name: "Earth", dist: 210, mass: 22, radius: 6.5, color: "#38bdf8", glow: "rgba(56, 189, 248, 0.5)"},
                {name: "Mars", dist: 275, mass: 12, radius: 5, color: "#f87171", glow: "rgba(248, 113, 113, 0.45)"},
                {name: "Jupiter", dist: 390, mass:110, radius: 12, color: "#fb923c", glow: "rgba(251, 146, 60, 0.5)"},
                {name: "Saturn", dist: 500, mass: 85, radius: 10.5, color: "#fde047", glow: "rgba(253, 224, 71, 0.45)"},
            ];

            const bodies = [sun];
            let totalMomentumX = 0;
            let totalMomentumY = 0;

            planetConfigs.forEach((cfg, idx) => {
               const angle = (idx * Math.PI) / 2.4;
               const x = Math.cos(angle) * cfg.dist;
               const y = Math.sin(angle) * cfg.dist;

               const speed = this.circularSpeed(G, sunMass, cfg.dist);
               const vx = -Math.sin(angle) * speed;
               const vy = Math.cos(angle) * speed;

               totalMomentumX += cfg.mass * vx;
               totalMomentumY += cfg.mass * vy;

               bodies.push(
                new Body(x, y, vx, vy, "planet", {
                    name: cfg.name,
                    mass: cfg.mass,
                    radius: cfg.radius,
                    color: cfg.color,
                    glow: cfg.glow,
                })
               );
            });

            sun.vx = -totalMomentumX / sun.mass;
            sun.vy = -totalMomentumY / sun.mass;

            return bodies;
    }

    static createBinarySystem(G) {
        const m1 = 1400;
        const m2 = 1400;
        const seperation = 160;
        const r = seperation / 2;

        const vStar = Math.sqrt((G * m1) / (4 * r));

        const starA = new Body(-r, 0, 0, -vStar, "star", {
            name: "Alpha",
            mass: m1,
            radius: 15,
            color: "#38bdf8",
            glow: "rgba(56, 189, 248, 0.75)"
        });

        const starB = new Body(r, 0, 0, vStar, "star", {
            name: "Beta",
            mass: m2,
            radius: 15,
            color: "#fb923c",
            glow: "rgba(251, 146, 60, 0.75)"
        });


        const planetDist = 340;
        const vPlanet = this.circularSpeed(G, m1 + m2, planetDist);
        const circumbinaryPlanet = new Body(0, -planetDist, vPlanet, 0, "planet", {
            name: "Tatooine",
            mass: 20,
            radius: 6.5,
            color: "#4ade80",
            glow: "rgba(74, 222, 128, 0.5)"
        });

        return [starA, starB, circumbinaryPlanet];
    }

    static createFigureEight(G) {
        const mass = 900;
        const scalePos = 180;
        const scaleVel = Math.sqrt((G * mass) / scalePos);

        const x1 = -0.97000436 * scalePos;
        const y1 = 0.24308753 * scalePos;
        const vx3 = -0.93240737 * scaleVel;
        const vy3 = -0.86473146 * scaleVel;

        const b1 = new Body(x1, y1, -vx3 / 2, -vy3 / 2, "star", {
            name: "Body 1",
            mass,
            radius: 12,
            color: "#f43f5e",
            glow: "rgba(244, 63, 94, 0.7)"
        });

        const b2 = new Body(-x1, -y1, -vx3 / 2, -vy3 / 2, "star", {
            name: "Body 2",
            mass,
            radius: 12,
            color: "#38bdf8",
            glow: "rgba(56, 189, 248, 0.7)"
        });

        const b3 = new Body(0, 0, vx3, vy3, "star", {
            name: "Body 3",
            mass,
            radius: 12,
            color: "#facc15",
            glow: "rgba(250, 204, 21, 0.7)"
        });

        return [b1, b2, b3];
    }

    static createAccretionDisk(G) {
        const bhMass = 7500;
        const blackHole = new Body(0, 0, 0, 0, "blackhole", {
            name: "singularity",
            mass: bhMass,
            radius: 14, 
            color: "#020617",
            glow: "rgba(168, 85, 247, 0.9)"
        });

        const bodies = [blackHole];
        const particleCount = 65;

        for (let i = 0; i < particleCount; i++) {
            const dist = 110 + (i / particleCount) * 290 + (Math.random() - 0.5) * 18;
            const angle = Math.random() * Math.PI * 2;
            
            const x = Math.cos(angle) * dist;
            const y = Math.sin(angle) * dist;


            const speed = this.circularSpeed(G, bhMass, dist) * (0.96 + Math.random() * 0.08);
            const vx = -Math.sin(angle) * speed;
            const vy = Math.cos(angle) * speed;

            const isPlanet = i % 14 === 0;
            bodies.push(
                new Body(x, y, vx, vy, isPlanet ? "planet" : "asteroid", {
                    mass: isPlanet ? 15 : 1.5,
                    radius: isPlanet ? 5 : 2.5,
                    color: dist < 210 ? "#c084fc" : "#38bdf8",
                    glow: dist < 210 ? "rgba(192, 132, 252, 0.45)" : "rgba(56, 189, 248, 0.35)"
                })
            );
        }

        return bodies;
    }
}

