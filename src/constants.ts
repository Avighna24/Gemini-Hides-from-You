/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export const ZONES = {
  global: { 
    id: 'global', 
    name: 'Global (Anywhere)', 
    bounds: null, 
    center: { lat: 20, lng: 0 }, 
    zoom: 2 
  },
  europe: { 
    id: 'europe', 
    name: 'Europe Only', 
    bounds: { north: 71.5, south: 35.0, west: -25.0, east: 40.0 }, 
    center: { lat: 50, lng: 10 }, 
    zoom: 4 
  },
  north_america: { 
    id: 'north_america', 
    name: 'North America', 
    bounds: { north: 83.0, south: 15.0, west: -168.0, east: -52.0 }, 
    center: { lat: 45, lng: -100 }, 
    zoom: 3 
  },
  asia_south_pacific: { 
    id: 'asia_south_pacific', 
    name: 'Asia and South Pacific Division', 
    bounds: { north: 55.0, south: -47.0, west: 60.0, east: 180.0 }, 
    center: { lat: 10, lng: 115 }, 
    zoom: 3 
  },
  north_pacific: { 
    id: 'north_pacific', 
    name: 'North Pacific Division', 
    bounds: { north: 72.0, south: 0.0, west: 100.0, east: -110.0 }, 
    center: { lat: 35, lng: -175 }, 
    zoom: 3 
  },
  landmarks: {
    id: 'landmarks',
    name: 'Major Cities (Global)',
    bounds: null,
    center: { lat: 20, lng: 0 },
    zoom: 2
  }
};
