# Orbital Sandbox CrossRoads

You are basically the controller of the universe here. This is a web-based N-body gravity simulator where you can spawn asteroids, planets, stars, and black holes, slingshot them into orbit, or just watch chaotic star systems tear each other apart. 

I'm a physics student, so I tried to keep the math underneath as legit as possible—it runs on Velocity-Verlet integration, tracks total kinetic + potential energy in real time, and even lets planets accrete enough mass to ignite into stars (and eventually collapse into black holes).

**Live Demo:** https://samarthnarsipur.github.io/Orbital-Sandbox-CrossRoads/

## What you can do in it
* **Slingshot anything:** Click and drag anywhere in space to launch asteroids, planets, stars, or black holes with custom velocity.
* **Play with presets:** Test out our Solar System, a Binary Star system with a circumbinary planet, the classic Figure-8 Three-Body choreography, or a Black Hole accretion disk.
* **Break the laws of physics:** Tweak the gravitational constant (`G`), speed up time, stretch out orbital trails, or toggle collision merging.
* **Watch spacetime bend:** Toggle the spacetime grid to see massive stars and black holes warp the fabric around them, plus live velocity vectors and energy telemetry.

## Controls
* **Left-Click + Drag:** Spawn and slingshot a body
* **Scroll Wheel:** Zoom in and out
* **Right-Click + Drag (or Shift + Drag):** Pan around space
* **Spacebar:** Pause / Resume
* **R:** Reset the current preset

## Built with
Pure HTML, CSS, and vanilla JavaScript (`physics.js`, `presets.js`, `renderer.js`, `main.js`) and a dozen shots of espresso : ) No external libraries or frameworks—just math and HTML5 Canvas.
