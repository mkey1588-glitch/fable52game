// The name of the game and the missions it hands out, in order. Every one is checked for real in rules() in main.js.
export const TITLE = 'SAVE THE WORLD', SUB = 'with Fable';

// need: what ends the mission. bag = take it, return = take it and bring it back, boss = their boss goes down, all = everyone goes down.
// limit: seconds on the clock. goal: what the screen says once you reach the building. won: said after your name when you finish.
// {n} becomes the number of armed men on the street.
export const MISSIONS = [
  { id: 'bag', name: 'THE BLACK BAG', need: 'bag',
    line: 'The codes that can end the world are in a black bag on a rooftop. Take it.',
    goal: ['Climb to the roof and take the bag', 'Three flights of stairs. Their boss is at the top.'],
    up: 'Go up. The bag is on the roof.', won: 'the codes are safe. The world gets another day.' },
  { id: 'boss', name: 'CUT THE HEAD', need: 'boss',
    line: 'One man is about to sell the world. He is on a rooftop. Stop him.',
    goal: ['Climb to the roof and stop their boss', 'Three flights of stairs. He will not come quietly.'],
    up: 'Go up. He is on the roof.', won: 'he is done selling. The world stays where it is.' },
  { id: 'all', name: 'CLEAN STREET', need: 'all',
    line: '{n} armed men are holding one street. Take down every one of them.',
    goal: ['Take down every one of them', ''],
    up: 'Clear the building, floor by floor.', won: 'the street is clear. Nobody is holding it now.' },
  { id: 'clock', name: 'FIVE MINUTES', need: 'bag', limit: 300,
    line: 'The bag on that rooftop leaves in five minutes. Get to it first.',
    goal: ['Climb to the roof and take the bag', 'Three flights of stairs. Watch the clock.'],
    up: 'Go up. The bag is on the roof.', won: 'you beat the clock. The bag goes nowhere.' },
  { id: 'return', name: 'THE GETAWAY', need: 'return',
    line: 'Take the bag off the rooftop and bring it back to the bus stop.',
    goal: ['Climb to the roof and take the bag', 'Three flights of stairs. Then you still have to get out.'],
    up: 'Go up. The bag is on the roof.', won: 'you got out with it. The world owes you one.' },
];
