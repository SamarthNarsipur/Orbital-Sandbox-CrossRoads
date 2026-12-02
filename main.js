window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("simCanvas");
    const physics = new PhysicsEngine();
    const renderer = new Renderer(canvas);

    renderer.resize();
    window.addEventListener("resize", () => renderer.resize());


    let bodies = PresetManager.load("solar", physics);
    physics.computeAccelerations(bodies);

    let isPaused = false;
    let timeScale = 1.0;
    let maxTrailLength = 120;
    let selectedBodyType = "asteroid";

    const dragState = {
        active: false,
        startX: 0,
        startY: 0,
        currX: 0,
        currY: 0
    };

    const panState = {
        active: false,
        lastClientX: 0,
        lastClientY: 0
    };

    const statBodies = document.getElementById("statBodies");
    const statTime = document.getElementById("statTime");
    const statEnergy = document.getElementById("statEnergy");
    const statZoom = document.getElementById("statZoom");

    const typeButtons = document.querySelectorAll(".type-btn");
    const presetSelect = document.getElementById("presetSelect");
    const loadPresetBtn = document.getElementById("loadPresetBtn");

    const gSlider = document.getElementById("gSlider");
    const gVal = document.getElementById("gVal");
    const dtSlider = document.getElementById("dtSlider");
    const dtVal = document.getElementById("dtVal");
    const trailSlider = document.getElementById("trailSlider");
    const trailVal = document.getElementById("trailVal");

    const toggleVectors = document.getElementById("toggleVectors");
    const toggleGrid = document.getElementById("toggleGrid");
    const toggleCollisions = document.getElementById("toggleCollisions");

    const pauseBtn = document.getElementById("pauseBtn");
    const clearBtn = document.getElementById("clearBtn");


    typeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            typeButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            selectedBodyType = btn.dataset.type;
        });
    });


    function loadSelectedPreset() {
        bodies = PresetManager.load(presetSelect.value, physics);
        physics.computeAccelerations(bodies);
        renderer.camera.x = 0;
        renderer.camera.y = 0;
        renderer.camera.zoom = 1.0;
    }

    loadPresetBtn.addEventListener("click", loadSelectedPreset);

    gSlider.addEventListener("input", (e) => {
        physics.G = parseFloat(e.target.value);
        gVal.textContent = physics.G.toFixed(1);
    });

    dtSlider.addEventListener("input", (e) => {
        timeScale = parseFloat(e.target.value);
    dtVal.textContent = `${timeScale.toFixed(1)}x`;
});

    trailSlider.addEventListener("input", (e) => {
        maxTrailLength = parseInt(e.target.value, 10);
        trailVal.textContent = maxTrailLength;
    });

    toggleVectors.addEventListener("change", (e) => {
        renderer.showVectors = e.target.checked;
    });

    toggleGrid.addEventListener("change", (e) => {
        renderer.showGrid = e.target.checked;
    });

    toggleCollisions.addEventListener("change", (e) => {
        physics.mergeOnCollision = e.target.checked;
    });

    function togglePause() {
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? "Resume" : "Pause";
    }

    pauseBtn.addEventListener("click", togglePause);

    clearBtn.addEventListener("click", () => {
        bodies =[];
        physics.simTime = 0;
        dragState.active = false;
    });


    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    canvas.addEventListener("mousedown", (e) => {
        if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
            panState.active = true;
            panState.lastClientX = e.clientX;
            panState.lastClientY = e.clientY;
            canvas.style.cursor = "grabbing";
            return;
        }

          if (e.button === 0) {
            const worldPos = renderer.screenToWorld(e.clientX, e.clientY);
            dragState.active = true;
            dragState.startX = worldPos.x;
            dragState.startY = worldPos.y;
            dragState.currX = worldPos.x;
            dragState.currY = worldPos.y;
          }
    });

    window.addEventListener("mousemove", (e) => {
        if (panState.active) {
            const dx = (e.clientX - panState.lastClientX) / renderer.camera.zoom;
            const dy = (e.clientY - panState.lastClientY) / renderer.camera.zoom;
            renderer.camera.x -= dx;
            renderer.camera.y -= dy;
            panState.lastClientX = e.clientX;
            panState.lastClientY = e.clientY;
            return;
        }

        if (dragState.active) {
            const worldPos = renderer.screenToWorld(e.clientX, e.clientY);
            dragState.currX = worldPos.x;
            dragState.currY = worldPos.y;
        }
    });

    window.addEventListener("mouseup", (e) => {
        if (panState.active) {
            panState.active = false;
            canvas.style.cursor = "crosshair";
        }

        if (dragState.active && e.button === 0) {
            const vx = (dragState.startX - dragState.currX) * 0.04;
            const vy = (dragState.startY - dragState.currY) * 0.04;

            const newBody = new Body(
                dragState.startX,
                dragState.startY,
                vx,
                vy,
                selectedBodyType
            );

            bodies.push(newBody);
            physics.computeAccelerations(bodies);
            dragState.active = false;
        }
    });

    canvas.addEventListener(
        "wheel",
        (e) => {
            e.preventDefault();
            const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
            const nextZoom = Math.min(4.0, Math.max(0.2, renderer.camera.zoom * zoomFactor));

            const beforeZoom = renderer.screenToWorld(e.clientX, e.clientY);
            renderer.camera.zoom = nextZoom;
            const afterZoom = renderer.screenToWorld(e.clientX, e.clientY);

            renderer.camera.x += beforeZoom.x - afterZoom.x;
            renderer.camera.y += beforeZoom.y - afterZoom.y;
        },
        { passive: false }
    );

    window.addEventListener("keydown", (e) => {
        if (e.code === "Space") {
            e.preventDefault();
            togglePause();
        } else if (e.key.toLowerCase() === "r") {
            loadSelectedPreset();
        }
    });


    function updateTelemetry() {
        statBodies.textContent = bodies.length;
        statTime.textContent = `${physics.simTime.toFixed(1)} yr`;
        const energy = physics.calculateTotalEnergy(bodies);
        statEnergy.textContent = `${energy.toFixed(0)} J`;
        statZoom.textContent = `${renderer.camera.zoom.toFixed(1)}x`;
    }

    function loop() {
        if (!isPaused) {
            bodies = physics.step(bodies, timeScale, maxTrailLength, 4);
        }

        renderer.render(bodies, dragState, selectedBodyType);
        updateTelemetry();

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
});

