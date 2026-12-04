# Orbital Sandbox CrossRoads

You are basically the controller of the universe here. This is a web-based N-body gravity simulator where you can spawn asteroids, planets, stars, and black holes, slingshot them into orbit, or just watch chaotic star systems tear each other apart. 
<img width="1917" height="910" alt="Screenshot 2026-12-02 201517" src="https://github.com/user-attachments/assets/c4f42f8e-171a-4b48-979c-f38963de5b1b" />

I'm a physics student, so I tried to keep the math underneath as legit as possible—it runs on Velocity-Verlet integration, tracks total kinetic + potential energy in real time, and even lets planets accrete enough mass to ignite into stars (and eventually collapse into black holes).
<img width="1917" height="902" alt="Screenshot 2026-12-02 201558" src="https://github.com/user-attachments/assets/8bcce92c-3ce2-42f3-846f-93cb879b59d8" />

**Live Demo:** https://samarthnarsipur.github.io/Orbital-Sandbox-CrossRoads/

## What you can do in it
* **Slingshot anything:** Click and drag anywhere in space to launch asteroids, planets, stars, or black holes with custom velocity.
* **Play with presets:** Test out our Solar System, a Binary Star system with a circumbinary planet, the classic Figure-8 Three-Body choreography, or a Black Hole accretion disk.
* **Break the laws of physics:** Tweak the gravitational constant (`G`), speed up time, stretch out orbital trails, or toggle collision merging.
* **Watch spacetime bend:** Toggle the spacetime grid to see massive stars and black holes warp the fabric around them, plus live velocity vectors and energy telemetry.
<img width="1917" height="907" alt="Screenshot 2026-12-02 201548" src="https://github.com/user-attachments/assets/ca5ee0e9-afd1-4c3e-ac16-99a37cf808bb" />

## Controls
* **Left-Click + Drag:** Spawn and slingshot a body
* **Scroll Wheel:** Zoom in and out
* **Right-Click + Drag (or Shift + Drag):** Pan around space
* **Spacebar:** Pause / Resume
* **R:** Reset the current preset to get a fresh new start!
<img width="1917" height="907" alt="Screenshot 2026-12-02 201533" src="https://github.com/user-attachments/assets/e99240a4-cf34-4c96-8970-3b0790155032" />

## Built with
Pure HTML, CSS, and vanilla JavaScript (`physics.js`, `presets.js`, `renderer.js`, `main.js`) and a dozen shots of espresso : ) No external libraries or frameworks—just math and HTML5 Canvas.
