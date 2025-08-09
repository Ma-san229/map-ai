"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_STYLE_DEFAULT = "mapbox://styles/mapbox/streets-v12";

type BaseKind = "mapbox" | "gsi";

type GsiVariant = "std" | "pale" | "seamlessphoto";

function getGsiTiles(variant: GsiVariant): { tiles: string[]; maxzoom: number } {
  switch (variant) {
    case "pale":
      return { tiles: ["https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png"], maxzoom: 18 };
    case "seamlessphoto":
      return { tiles: ["https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg"], maxzoom: 18 };
    case "std":
    default:
      return { tiles: ["https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png"], maxzoom: 18 };
  }
}

function makeGsiStyle(variant: GsiVariant) {
  const { tiles, maxzoom } = getGsiTiles(variant);
  return {
    version: 8 as const,
    sources: {
      gsi: {
        type: "raster" as const,
        tiles,
        tileSize: 256,
        attribution:
          "<a href=\"https://maps.gsi.go.jp/development/ichiran.html\" target=\"_blank\" rel=\"noreferrer\">地理院タイル</a>",
        maxzoom
      }
    },
    layers: [
      {
        id: "gsi",
        type: "raster" as const,
        source: "gsi",
        minzoom: 0,
        maxzoom
      }
    ]
  };
}

export default function Map() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  const [base, setBase] = useState<BaseKind>("mapbox");
  const [gsiVariant, setGsiVariant] = useState<GsiVariant>("std");

  // Read token at runtime on client
  const token = useMemo(() => process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || "", []);

  useEffect(() => {
    // Set token before instantiating
    mapboxgl.accessToken = token;

    if (!containerRef.current) return;
    if (mapRef.current) return; // instantiate once

    mapRef.current = new mapboxgl.Map({
      container: containerRef.current,
      style: MAPBOX_STYLE_DEFAULT,
      center: [139.767052, 35.681167], // Tokyo Station
      zoom: 11,
      pitch: 0,
      bearing: 0,
      hash: true
    });

    mapRef.current.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), "top-left");

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [token]);

  // Update style when base or GSI variant changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const center = map.getCenter();
    const zoom = map.getZoom();
    const bearing = map.getBearing();
    const pitch = map.getPitch();

    const restoreCamera = () => {
      map.jumpTo({ center, zoom, bearing, pitch });
    };

    if (base === "mapbox") {
      map.setStyle(MAPBOX_STYLE_DEFAULT);
      map.once("style.load", restoreCamera);
    } else {
      map.setStyle(makeGsiStyle(gsiVariant) as unknown as mapboxgl.StyleSpecification);
      map.once("style.load", restoreCamera);
    }
  }, [base, gsiVariant]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh" }}>
      <div className="controls">
        <div className="row">
          <label>
            <input
              type="radio"
              name="base"
              value="mapbox"
              checked={base === "mapbox"}
              onChange={() => setBase("mapbox")}
            />
            Mapbox
          </label>
          <label>
            <input
              type="radio"
              name="base"
              value="gsi"
              checked={base === "gsi"}
              onChange={() => setBase("gsi")}
            />
            国土地理院 (GSI)
          </label>
        </div>

        {base === "gsi" && (
          <label>
            GSI タイル:
            <select
              value={gsiVariant}
              onChange={(e) => setGsiVariant(e.target.value as GsiVariant)}
            >
              <option value="std">標準地図 (std)</option>
              <option value="pale">淡色地図 (pale)</option>
              <option value="seamlessphoto">写真 (seamlessphoto)</option>
            </select>
          </label>
        )}
      </div>
      <div id="map" ref={containerRef} />
    </div>
  );
}