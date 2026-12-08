# macbook-v4: Hinge simulator

**Idea:** a real CSS-3D laptop (base slab, key deck, trackpad, lid with thickness, hinge) where you drag the lid edge to set its angle, with momentum and a soft magnet to 0 and 105 degrees.

**Differs from current page / other variants:** direct manipulation first. Drag the lid (lid angle), drag the background (orbit, clamped yaw/pitch), slider and arrow keys as backups. The screen is a small desktop with her site in a window that goes frosted to clear with the angle; "Go full screen" zooms the camera until the site fills the viewport (Esc, Exit button or browser back zooms out).

**Look at:** stickers on the closed lid (click one for its note, some open the lid and a card); the screen waking from black at about 6-34 degrees; crisp text in full screen (window moves out of the 3D tree once the zoom settles); phone view (full screen rotates the screen 90 degrees).

Open: `/mocks/macbook-v4/` (serve repo root). Test hooks: `?angle=45&yaw=-60&pitch=10&fs=1`. Shots: `shots/shoot.mjs`.
