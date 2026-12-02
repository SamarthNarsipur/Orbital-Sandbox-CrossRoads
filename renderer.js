class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.camera = {
            x : 0,
            y : 0,
            zoom: 1.0
        };

        this.showVectors = true;
        this.showGrid = true;

        this.bgStars = Array.from({ length: 180 }, () => ({
            x: (Math.random() - 0.5) * 4000,
            y: (Math.random() - 0.5) * 4000,
            size: Math.random() * 1.6 + 0.4,
            alpha: Math.random() * 0.6 + 0.2
        }));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    screenToWorld(sx, sy) {
        return {
            x: (sx - this.canvas.width / 2) / this.camera.zoom + this.camera.x,
            y: (sy - this.canvas.height / 2) / this.camera.zoom + this.camera.y
        };
    }

    worldToScreen(wx, wy) {
        return {
            x: (wx - this.camera.x) * this.camera.zoom + this.canvas.width / 2,
            y: (wy - this.camera.y) * this.camera.zoom +this.canvas.height / 2
        };
    }


    drawBackground() {
        const ctx = this.ctx;
        ctx.fillStyle = "#05070d";
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);


        ctx.save();
        for (const star of this.bgStars) {
            const sx = (star.x - this.camera.x * 0.2) * Math.pow(this.camera.zoom, 0.3) + this.canvas.width / 2;
            const sy = (star.y - this.camera.y * 0.2) * Math.pow(this.camera.zoom, 0.3) + this.canvas.height / 2;

            if (sx < 0 || sx > this.canvas.width || sy < 0 || sy > this.canvas.height) continue;

            ctx.fillStyle = `rgba(226, 232, 240, ${star.alpha})`;
            ctx.beginPath();
            ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawSpacetimeGrid(bodies) {
        if (!this.showGrid) return;

        const ctx = this.ctx;
        const spacing = 60;
        const halfW = (this.canvas.width / 2) / this.camera.zoom + spacing * 2;
        const halfH = (this.canvas.height / 2) / this.camera.zoom + spacing * 2;

        const startX = Math.floor((this.camera.x - halfW) / spacing) * spacing;
        const endX = Math.ceil((this.camera.x + halfW) / spacing) * spacing;
        const startY = Math.floor((this.camera.y - halfH) / spacing) * spacing;
        const endY = Math.ceil((this.camera.y + halfH) / spacing) * spacing;

        const warpPoint = (wx, wy) => {
            let offsetX = 0;
            let offsetY = 0;

            for (const b of bodies) {
                if (b.mass < 25) continue;
                const dx = b.x - wx;
                const dy = b.y - wy;
                const distSq = dx * dx + dy * dy + 1600;
                const dist = Math.sqrt(distSq);
                const pull = Math.min(38, (b.mass * 0.45) / dist);
                offsetX += (dx / dist) * pull;
                offsetY += (dy / dist) * pull;
            }

            return {x: wx + offsetX, y: wy+ offsetY };
        };

        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.11)";
        ctx.lineWidth = 1 / this.camera.zoom;


        for (let x = startX; x <= endX; x += spacing) {
            ctx.beginPath();
            for (let y = startY; y <= endY; y += spacing / 2) {
                const p = warpPoint(x, y);
                if (y === startY) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.stroke();
        }


        for (let y = startY; y <= endY; y += spacing) {
            ctx.beginPath();
            for (let x = startX; x <= endX; x += spacing / 2) {
                const p = warpPoint(x,y);
                if (x === startX) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.stroke();
        }

        ctx.restore();
    }

    drawTrails(bodies) {
        const ctx = this.ctx;
        ctx.save();
        ctx.lineCap = "round";

        for (const b of bodies) {
            if (b.trail.length < 2) continue;

            for (let i = 1; i < b.trail.length; i++) {
                const alpha = (i / b.trail.length) * 0.55;
                ctx.strokeStyle = b.color;
                ctx.globalAlpha = alpha;
                ctx.lineWidth = Math.max(1, b.radius * 0.35);

                ctx.beginPath();
                ctx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
                ctx.lineTo(b.trail[i].x, b.trail[i].y);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    drawBodies(bodies) {
        const ctx = this.ctx;
        ctx.save();

        for (const b of bodies) {
            const glowRadius = b.isBlackHole ? b.radius * 3.4 : b.radius * 2.6;
            const grad = ctx.createRadialGradient(b.x, b.y, b.radius * 0.3, b.x, b.y, glowRadius);
            grad.addColorStop(0, b.glow);
            grad.addColorStop(1, "rgba(0,0,0,0)");

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(b.x, b.y, glowRadius, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fill();

            if (b.isBlackHole) {
                ctx.strokeStyle = "#e879f9";
                ctx.lineWidth = 2 / this.camera.zoom;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.radius * 1.15, 0, Math.PI * 2);
                ctx.stroke();
            }

            if (this.showVectors) {
                const speed = Math.hypot(b.vx, b.vy);
                if (speed > 0.05) {
                    const arrowScale = 8;
                    const endX = b.x + b.vx * arrowScale;
                    const endY = b.y + b.vy * arrowScale;

                    ctx.strokeStyle = "#34d399";
                    ctx.lineWidth = 1.5 / this.camera.zoom;
                    ctx.beginPath();
                    ctx.moveTo(b.x, b.y);
                    ctx.lineTo(endX, endY);
                    ctx.stroke();
                }
            }

            if (b.name && b.type !== "asteroid" && this.camera.zoom > 0.45) {
                ctx.fillStyle = "rgba(226, 232, 240, 0.75)";
                ctx.font = `${11 / this.camera.zoom}px Segoe UI, sans-serif`;
                ctx.fillText(b.name, b.x + b.radius + 5, b.y + 4);
            }
        }

        ctx.restore();
    }

    drawSlingshotPreview(dragState, selectedType) {
        if (!dragState.active) return;

        const ctx = this.ctx;
        const template = BODY_TYPES[selectedType] || BODY_TYPES.planet;

        const vx = (dragState.startX - dragState.currX) * 0.04;
        const vy = (dragState.startY - dragState.currY) * 0.04;

        ctx.save();

        ctx.setLineDash([5 / this.camera.zoom, 5 / this.camera.zoom]);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5 / this.camera.zoom;
        ctx.beginPath();
        ctx.moveTo(dragState.startX, dragState.startY);
        ctx.lineTo(dragState.currX, dragState.currY);
        ctx.stroke();


        ctx.setLineDash([]);
        ctx.strokeStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(dragState.startX, dragState.startY);
        ctx.lineTo(dragState.startX + vx * 12, dragState.startY + vy * 12);
        ctx.stroke();


        ctx.fillStyle = template.color;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(dragState.startX, dragState.startY, template.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    render(bodies, dragState, selectedType) {
        this.drawBackground();

        const ctx = this.ctx;
        ctx.save();
        ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
        ctx.scale(this.camera.zoom, this.camera.zoom);
        ctx.translate(-this.camera.x, -this.camera.y);

        this.drawSpacetimeGrid(bodies);
        this.drawTrails(bodies);
        this.drawBodies(bodies);
        this.drawSlingshotPreview(dragState, selectedType);

        ctx.restore();
    }
}

