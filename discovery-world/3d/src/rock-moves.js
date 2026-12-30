// SCATTERED ROCKS THAT MOVED ASIDE (overlap pass).
// A planet's ground rocks are scattered by a repeatable "random" when she lands; the parks and rides are built later, as she
// walks up to them, and some rocks ended up inside a trampoline, a water channel or a wall. Each rock listed here stands
// a little to the side instead: 'x,z' of where the scatter puts it (centimetres; x from the planet's start) -> [dx, dz] metres.
// Nothing else about the rock changes, and every rock not listed is exactly where it was.
// The list is made by the overlap detector: node tools/overlap-audit.mjs --rock-moves  (it rewrites this file; run it
// again after adding or moving something on a planet, and see HELPER_OVERLAP_NOTES.md).
export const ROCK_MOVES = {
  moon: { '13003,-440': [-1.09,-2.77], '25575,-1229': [0,-1.82], '773,-319': [0,-2.08] },
  mercury: { '18353,-1073': [-0.88,0], '11694,-535': [-1.17,0], '15494,-460': [0,-0.88], '743,-480': [0,-0.78], '16180,-493': [0,-0.54], '18451,-469': [0,-0.63], '31157,-948': [1,0], '19911,-431': [0,0.47], '15335,-459': [0.89,-0.6], '16668,-776': [0,1.43], '23655,-492': [0,0.45] },
  venus: { '19120,-555': [0,-0.79], '24492,-1002': [0,0.89], '15009,-2115': [0.81,0] },
  mars: { '17982,-1143': [0,-3.22], '17178,-673': [0,-1.52], '12820,-401': [0,-2.02], '16559,-929': [0,-1.46], '24245,-576': [0,0.7], '30886,-753': [-0.87,0], '18209,-1128': [0.49,0] },
  pluto: { '16510,-743': [0,1.27], '28709,-922': [0.67,0], '26852,-435': [-2.14,0], '15054,-521': [-0.56,0] },
  sun: { '31476,-321': [0,-2] },
};
