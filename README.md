# The Gospel Atlas

An interactive 3D terrain map of the places, journeys and scripture of the Gospels.

Open it at https://gospel-atlas.github.io/

## What is in it

- 58 journey steps, from Zechariah in the Temple to the ascension, each with its passages in the King James and American Standard versions
- 185 places, with what was found there, what is left today and how sure the location is
- 33 primary source cards: inscriptions, coins, scrolls and ancient texts
- Short tours, a timeline with the feasts, everyday life, and Then and Now plans of seven places

Every place carries a label for its certainty, and links to its sources. Homes, fields, trees and boats are illustrative.

## Using it

Drag to move and pinch or scroll to zoom. To see the hills from another side, turn the map with a twist of two fingers, or by dragging with the right mouse button. Two fingers up or down tilt it. The compass brings north back to the top.

Step through the journey at the bottom of the screen. Each step shows only its own places, its way and its passage, and Show everything brings the rest back.

It runs in a web browser on a computer, tablet or phone. After the first visit it also opens without a connection.

To run a copy on your own computer, start any web server in this folder, for example `python3 -m http.server`, and open the address it prints.

## Credits

- Building outlines and present-day features: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- Elevation: [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)
- Place coordinates: [OpenBible.info](https://www.openbible.info/geo/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Further points: [Pleiades](https://pleiades.stoa.org/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), and [Wikidata](https://www.wikidata.org/), CC0
- Road comparison: [Ancient World Mapping Center](https://awmc.unc.edu/), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- Water on the Egypt map: Natural Earth, public domain
- Scripture text: holy-bible 1.3.0, see [bible-license.txt](bible-license.txt)
- Painted scenes: AI-assisted illustrations

The two GeoJSON files are provided under ODbL 1.0. Their fields are described in [schema.txt](schema.txt).
