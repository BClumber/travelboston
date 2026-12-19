# Travel Boston

A train, flight and model-train simulator of the Boston area, made for a young train fan. Runs in a phone or tablet browser.

- **Train** - drive from South Station through Back Bay to Stoughton, or stay on the main line to Providence. Four views, including the driver's cab.
- **Fly** - a small prop plane, a private jet, an airliner or a helicopter from Logan to Norwood or Providence, with landmarks, roads and tunnels along the way.
- **Fast train** - drive the Acela from Boston to Washington, D.C., stopping at Route 128, Providence, New Haven, New York, Philadelphia and Baltimore, past the shoreline, the big bridges and the Capitol.
- **Tunnel drive** - drive a car, school bus or fire truck under the harbor to the airport, with spoken lessons for 3-4 year olds (down/up, dark/light, in/out, counting, colours) and a see-through side view of the water above.
- **Subway** - pick the Red, Orange, Blue or Green Line by colour and drive it stop by stop: tunnels, tiled stations, the bridge over the Charles, the open cut, under the harbor to the airport and the beach, and the trolley on the street. Counts the stops out loud.
- **Model trains** - build a table layout with hills, a mountain, scenery and a wild track option.
- **Spaceport** - pick the Moon Rocket with its Moon Lander, the Space Plane, the Landing Rocket or the Mars Rocket, count down and launch from the spaceport island in Boston Harbor (east of Logan, with the skyline behind the pad), lean over and drop stages to reach orbit, then go on to land on the Moon or Mars and come home: the capsule splashes down in the harbor under parachutes, the Shuttle glides in over the city to the island runway, the Falcon 9 booster and Starship land on the landing pad. Lever = engine power, stick = lean. No crashes: a hard landing bounces back up to try again, and the autopilot can fly any part.

## Running it

Play it at https://bclumber.github.io/travelboston/ . On a phone or tablet use "Add to Home Screen" (or "Install app") to get a full-screen app icon. On a computer, press H in the game for the keyboard keys.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page, menus and on-screen controls |
| `core.js` | Rendering setup, shared shapes, train cars, sound, controls |
| `world.js` | Rail line, stations, tunnels, city and scenery |
| `region.js` | Airports, roads and highways, the wider region |
| `places.js` | Named landmarks, the zoo, road tunnels, moving cars |
| `life.js` | People, shops, buses, subway and trolley lines, street details |
| `aircraft.js` | Planes and the helicopter |
| `train.js` / `fly.js` / `acela.js` / `tunnel.js` / `model.js` | The five play modes |
| `model.js` levels | The model table is 320 x 220 with three stepped levels (`mLV`): valley, town, summit. Drawn tracks get ramps, trestles and bridges from `levelPath` |
| `spaceport.js` | The Spaceport mode: picker, climb to orbit, trips, landings, autopilot |
| `spaceport_world.js` | The spaceport island in Boston Harbor, Earth, Moon and Mars, and the four spacecraft |
| `xspy.js` | X-ray I Spy at airport security: find things in the bags on the X-ray screen, four levels from toddler to grown-up screener |
| `trolley.js` | Trolley Zoom: a fast running game with Little Green the runaway trolley (loops, jumps, coins), hidden at the end of the Green Line |
| `kart.js` | Boston Grand Prix: a kart-style race of the game's vehicles on four Boston tracks, hidden as a sign on the Car Ride |
| `invaders.js` | Space Patrol: a space-invaders-style game at the Spaceport (zap marching space critters into stars), four levels |
| `ferry.js` | The Harbor Islands ferry: Long Wharf to Georges Island (Fort Warren, Boston Light) and home at sunset, with boating lessons and steering between buoys |
| `arcade.js` | Arcade pack: nine little games hidden around the game (duckling crossing, North End maze, container stacker, paper route, acorn time, seagull flap, train pinball, moon lander, train snake) |
| `places_learn.js` | Learning places: weather station, grocery store, fire station, police station, library, doctor and dentist, farm, post office, construction site, Symphony Hall music room |
| `duck.js` | Duck boat tour: through Back Bay, Beacon Hill, Faneuil Hall and the North End, then a splash into the Charles River past the Longfellow Bridge, MIT and the Hatch Shell |
| `brick.js` | The brick train: tap the tiny brick train on the rim of the Model Train table, shrink down and ride over the brick mountains (colours, counting, a snowman, fixing the trestle, a crystal cave and a surprise) |
| `maple.js` | Acorn and the Big Treehouse: an original story with talking engines whose faces move (Acorn, Gus the crane, Pip), a choice of two tracks, a drawbridge and a treehouse to build. Tap little Acorn on the Model Train table |
| `main.js` | Mode switching and the main loop |

The map is compressed: places are in the right order and direction, not at true distance. Aircraft and trains are generic, with no real company markings.
