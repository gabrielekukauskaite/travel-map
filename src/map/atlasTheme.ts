import type { Map, SymbolLayerSpecification } from "mapbox-gl";

const ATLAS = {
  water: "#a6bcc6",
  greenspace: "#dcd6ac",
  road: "#d9c7a0",
  border: "#9a7650",
  label: "#4a3220",
  labelHalo: "#f0e4c6",
  seaLabel: "#4a6270",
};

const LABEL_SOURCE = "atlas-labels";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/**
 * Mapbox Standard has no setting for its desert, ice and scrubland colours, so
 * they are toned towards parchment with a colour lookup table: a strip of 16
 * tiles (one per blue level), each 16px wide (red) and 16px high (green).
 * Blue tones are left alone so the sea keeps its colour.
 */
const createParchmentLookup = (): string | null => {
  const size = 16;
  const canvas = document.createElement("canvas");
  canvas.width = size * size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const image = ctx.createImageData(canvas.width, canvas.height);
  const parchment = [0.94, 0.89, 0.77];
  const parchmentLuma = 0.82;

  for (let b = 0; b < size; b++) {
    for (let g = 0; g < size; g++) {
      for (let r = 0; r < size; r++) {
        const rgb = [r, g, b].map((level) => level / (size - 1));
        const luma = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
        // 0 for blue tones, rising to 1 for neutral and warm tones
        const warmth = clamp((rgb[0] - rgb[2] + 0.06) / 0.06);
        // Compress highlights so white becomes pale parchment
        const tone = Math.min(luma, 0.8 + (luma - 0.8) * 0.5) / parchmentLuma;
        const offset = (g * canvas.width + b * size + r) * 4;

        rgb.forEach((channel, i) => {
          const toned = clamp(parchment[i] * tone);
          const mixed = channel + (toned - channel) * warmth * 0.7;
          image.data[offset + i] = Math.round(mixed * 255);
        });
        image.data[offset + 3] = 255;
      }
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png").split(",")[1];
};

/** Settings for the Mapbox Standard basemap that our custom style imports. */
export const createAtlasBasemapConfig = () => {
  const lookup = createParchmentLookup();

  return {
    lightPreset: "day",
    colorWater: ATLAS.water,
    colorGreenspace: ATLAS.greenspace,
    colorAdminBoundaries: ATLAS.border,
    colorMotorways: ATLAS.road,
    colorTrunks: ATLAS.road,
    colorRoads: ATLAS.road,
    // Replaced by the quieter labels in addAtlasLabels
    showPlaceLabels: false,
    showRoadLabels: false,
    showPointOfInterestLabels: false,
    showTransitLabels: false,
    ...(lookup ? { theme: "custom", "theme-data": lookup } : {}),
  };
};

/** Countries and seas at every zoom, with major cities once zoomed in. */
export const addAtlasLabels = (map: Map) => {
  if (map.getSource(LABEL_SOURCE)) return;

  map.addSource(LABEL_SOURCE, {
    type: "vector",
    url: "mapbox://mapbox.mapbox-streets-v8",
  });

  const shared = {
    type: "symbol",
    source: LABEL_SOURCE,
  } as const;
  const name: NonNullable<SymbolLayerSpecification["layout"]>["text-field"] = [
    "coalesce",
    ["get", "name_en"],
    ["get", "name"],
  ];
  const landLabelPaint = {
    "text-color": ATLAS.label,
    "text-halo-color": ATLAS.labelHalo,
    "text-halo-width": 1,
    "text-halo-blur": 1,
  };

  map.addLayer({
    ...shared,
    id: "atlas-sea-labels",
    "source-layer": "natural_label",
    filter: [
      "all",
      ["==", ["geometry-type"], "Point"],
      ["match", ["get", "class"], ["ocean", "sea"], true, false],
    ],
    layout: {
      "text-field": name,
      "text-font": ["Alegreya Italic", "Arial Unicode MS Regular"],
      "text-letter-spacing": 0.15,
      "text-max-width": 7,
      "text-size": ["interpolate", ["linear"], ["zoom"], 1, 12, 5, 19],
    },
    paint: { "text-color": ATLAS.seaLabel },
  });

  map.addLayer({
    ...shared,
    id: "atlas-city-labels",
    "source-layer": "place_label",
    minzoom: 5,
    filter: [
      "all",
      ["==", ["get", "class"], "settlement"],
      ["<=", ["get", "symbolrank"], 9],
    ],
    layout: {
      "text-field": name,
      "text-font": ["Alegreya Regular", "Arial Unicode MS Regular"],
      "text-max-width": 7,
      "text-size": 13,
    },
    paint: landLabelPaint,
  });

  map.addLayer({
    ...shared,
    id: "atlas-country-labels",
    "source-layer": "place_label",
    filter: ["==", ["get", "class"], "country"],
    layout: {
      "text-field": name,
      "text-font": ["Alegreya SC Medium", "Arial Unicode MS Regular"],
      "text-letter-spacing": 0.08,
      "text-max-width": 7,
      "symbol-sort-key": ["get", "symbolrank"],
      "text-size": [
        "interpolate",
        ["linear"],
        ["zoom"],
        1,
        ["step", ["get", "symbolrank"], 13, 3, 11, 5, 9],
        5,
        ["step", ["get", "symbolrank"], 22, 3, 19, 5, 16],
      ],
    },
    paint: landLabelPaint,
  });
};

const WORLD_WIDTH_AT_ZOOM_0 = 512;
// Below this zoom there are no country labels to show
const MIN_WORLD_ZOOM = 1.05;

/**
 * The zoom at which the world fills the frame's width. Narrow (phone) frames
 * stay a little closer in so that countries remain readable.
 */
export const getWorldZoom = (containerWidth: number) =>
  Math.max(Math.log2(containerWidth / WORLD_WIDTH_AT_ZOOM_0), MIN_WORLD_ZOOM);
