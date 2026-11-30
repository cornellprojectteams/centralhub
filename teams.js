/* Full names and the abbreviations used by the existing drivers spreadsheet. */
(function (root) {
  'use strict';
  const entries = [
    ['AguaClara', 'ACC'], ['AppDev', 'APPDEV'], ['AutoBoat', 'CUAB'],
    ['Autonomous Drone', 'CUAD'], ['Autonomous Sailboat', 'CUSAIL', 'CU Sail'],
    ['Autonomous Underwater Vehicle', 'CUAUV'], ['Baja', 'BAJA'],
    ['Biomedical Device', 'CUBMD'], ['ChemE Car', 'CHEME'], ['Combat Robotics', 'CRC'],
    ['Concrete Canoe', 'CCC'], ['Cornell Assistive Technologies', 'CAT'],
    ['Custom Silicon Systems', 'C2S2'], ['Data Science', 'CDS'], ['DEBUT', 'DEBUT'],
    ['Design Build Fly', 'DBF'], ['Digital Technology and Innovation', 'DTI'],
    ['Electric Vehicles', 'CEV'], ['Engineering World Health', 'EWH'],
    ['Engineers for a Sustainable World', 'ESW'], ['Engineers in Action', 'EIA'],
    ['Engineers Without Borders', 'EWB'], ['Extended Reality', 'CUXR'],
    ['FSAE Racing', 'FSAE', 'Formula'], ['GeoData', 'GEODATA'], ['Hack4Impact', 'H4I'],
    ['Hyperloop', 'HYPER'], ['iGEM', 'IGEM'], ['Mars Rover', 'CMR'], ['Nexus', 'NEXUS'],
    ['Operations Team', 'STAFF'], ['Rocketry', 'CRT'], ['Seismic Design', 'SEISMIC'],
    ['SensTech', 'SENST'], ['Solar Boat', 'CUSB'], ['Steel Bridge', 'BRIDGE'],
    ['Unmanned Air System', 'CUAIR']
  ];
  const key = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const aliases = new Map();
  entries.forEach(entry => entry.forEach(alias => aliases.set(key(alias), entry[0])));
  root.HubTeams = { names: entries.map(entry => entry[0]), canonical: value => aliases.get(key(value)) || String(value || '').trim() };
})(typeof window === 'undefined' ? globalThis : window);
