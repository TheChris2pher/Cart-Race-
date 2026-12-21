# Cart Rush • Downhill Series

Extract the ZIP. Upload all six files together at the GitHub repository root. Keep index.html next to the two browser scripts.

## Start

Use Node.js 20 or later. Run npm install and then npm start. Visit http://localhost:3000 in a WebGL 2 browser. For offline solo play you can also open index.html directly.

On Render use one Node Web Service connected to the repository. Leave Root Directory empty. Build with npm install and start with npm start. The server uses PORT. Keep one instance because private rooms live in memory. Restarting the service clears rooms.

## Play

Choose the track before creating a room. Share its seven-character code. Friends choose Join room and enter the code. The host starts with two to four players. Disconnected racers switch to AI. Create a fresh room for another race. Rooms expire after 30 minutes. Solo mode includes three bots.

| Action | Keyboard | Standard Xbox layout | Touch |
|---|---|---|---|
| Steer | A/D or arrows | Left stick or D-pad | Arrows |
| Brake | S or Down | LT | Brake |
| Nitro | Space | A | Nitro |
| Shove nearby rivals | E | X | Push |

Use the mouse or touch for menus. Press a controller button after connecting. Use HTTPS or localhost for gamepad support. R restarts a solo race. Landscape is recommended on phones.

Gold coins refill nitro and earn credits when you finish. Blue pads accelerate. Turquoise ramps launch the cart. Straighten before landing. The garage uses earned credits only. Coins, gear and personal records are saved in this browser, with no accounts or cloud sync. Intended for friendly play. Gear ownership is local and not verified competitively.
