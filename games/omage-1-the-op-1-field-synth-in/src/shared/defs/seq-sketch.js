// Sketch: draw a line with the encoders and the playhead sweeps it. Blue / ochre draw along x / y,
// gray / orange move the pen without drawing, shift + blue erases the columns the pen passes
// (all handled by the screen). Height is pitch around the held key, a gap in the line is a rest.
export default {
  kind: 'seq',
  id: 'sketch',
  name: 'SKETCH',
  params: [
    // note value of one column of the drawing
    { id: 'div', label: 'DIVIDER', enc: 1, shift: true, options: ['1/4', '1/8', '1/16', '1/32'], def: 2 },
    // pen jumps from dot to dot of the lattice (half a bar at 1/16, four semitones)
    { id: 'grid', label: 'GRID', enc: 2, shift: true, options: ['OFF', 'ON'], def: 0 },
    { id: 'hold', label: 'HOLD', enc: 3, shift: true, options: ['OFF', 'ON'], def: 0 },
  ],
  presets: [],
};
