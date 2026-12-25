/* Everything a bar owner would change lives here.
   bits: which loose pieces fly around the drink (media/bit0.webp to bit7.webp):
   0 ice, 1 lime and mint, 2 watermelon, 3 coffee bean, 4 lemon, 5 blue flower, 6 coconut, 7 mango
   glass: half the width of the glass and the height of its base in the photo, from 0 to 1. Only the splash outside it moves. */
const ITEMS = [
  { id: 'mango', word: 'Mango', name: 'Mango Margarita', kind: 'Cocktails', price: 260, tag: 'Sweet first. Then the chilli.', abv: '12% alcohol',
    line: 'Ripe carabao mango shaken with tequila and calamansi, served behind a rim of red chilli and sea salt.',
    more: 'We blend the fruit fresh every afternoon, so it pours thick and golden. Start with a sip from the rim, then stir the salt in as you go.',
    chips: ['Tequila', 'Carabao mango', 'Chilli salt'], bits: [7, 0, 1], glass: [.22, .90], bg: '#b9560d', glow: '#f29a35', accent: '#ffe27a', ink: '#331500' },
  { id: 'ternate', word: 'Ternate', name: 'Blue Ternate Tonic', kind: 'Cocktails', price: 280, tag: 'It changes when you squeeze.', abv: '9% alcohol',
    line: 'Gin steeped with blue ternate flowers and topped with cold tonic. Squeeze the lemon and watch it turn violet.',
    more: 'The colour comes only from the petals, which react to anything sour. It tastes clean and dry, with a little pepper at the end.',
    chips: ['Dry gin', 'Blue ternate', 'Tonic'], bits: [4, 5, 0], glass: [.16, .90], bg: '#33589f', glow: '#86b0ef', accent: '#ffcf96', ink: '#0d1c3d' },
  { id: 'pakwan', word: 'Pakwan', name: 'Pakwan Cooler', kind: 'Mocktails', price: 180, tag: 'Zero proof. Full summer.', abv: 'No alcohol',
    line: 'Watermelon crushed with ice, calamansi and mint. No alcohol, no syrup from a bottle, just the fruit.',
    more: 'We freeze half of the watermelon first, so it stays cold without getting watery. Good at noon, better on the second glass.',
    chips: ['Watermelon', 'Calamansi', 'Fresh mint'], bits: [2, 0, 1], glass: [.19, .79], bg: '#a92f45', glow: '#f07f8c', accent: '#ffe0c9', ink: '#3d0813' },
  { id: 'pandan', word: 'Pandan', name: 'Pandan Nojito', kind: 'Mocktails', price: 190, tag: 'All the mint. None of the rum.', abv: 'No alcohol',
    line: 'Pandan and coconut water over crushed mint and lime, topped with soda. A mojito for the one who drives home.',
    more: 'The pandan leaves are steeped overnight, which gives the green colour and that warm rice smell. Ask for less sweet if you like it sharp.',
    chips: ['Pandan', 'Coconut water', 'Mint and lime'], bits: [1, 0, 1], glass: [.17, .90], bg: '#205c38', glow: '#6cb673', accent: '#e6f58c', ink: '#0a2614' },
  { id: 'ube', word: 'Ube', name: 'Ube Colada', kind: 'Mocktails', price: 220, tag: 'Dessert with a straw.', abv: 'No alcohol',
    line: 'Purple yam, coconut cream and pineapple blended until thick, under whipped cream and toasted coconut.',
    more: 'Made with real ube halaya, so it is creamy and only a little sweet. No rum in this one, and nobody has ever missed it.',
    chips: ['Ube halaya', 'Coconut cream', 'Pineapple'], bits: [6, 0, 6], glass: [.17, .91], bg: '#6641a0', glow: '#bd9af0', accent: '#f3cfff', ink: '#1d0b36' },
  { id: 'kape', word: 'Barako', name: 'Barako Martini', kind: 'Cocktails', price: 270, tag: 'For nights that start late.', abv: '16% alcohol',
    line: 'Strong barako coffee, vodka and a little dark sugar, shaken hard until the foam stands up on its own.',
    more: 'The coffee is brewed to order and shaken while it is still hot, which is what builds the foam. Coffee beans on top, for luck.',
    chips: ['Vodka', 'Barako coffee', 'Dark sugar'], bits: [3, 0, 3], glass: [.25, .90], bg: '#96653a', glow: '#dcb07c', accent: '#ffdcae', ink: '#2b1405' },
];
const SIZES = [['Regular', '300 ml', 0], ['Large', '450 ml', 80], ['Pitcher', '1 litre', 420]]; // name, volume, extra price
const ICES = ['Less', 'Normal', 'Extra'], SWEETS = ['Full', 'Half', 'Low'];
const ADDS = [['Chilli salt rim', 20], ['Fresh fruit skewer', 45], ['Keep the glass', 180]];
const PHOTOS = [
  ['look-mango', 'Mango margarita in the late afternoon sun'], ['look-ternate', 'Bartender pouring tonic into a blue ternate gin'],
  ['work-bar', 'Bartender shaking a steel cocktail shaker'], ['look-pakwan', 'Laughing woman holding a watermelon cooler'],
  ['det-ternate', 'Ice, bubbles and lemon in a blue drink'], ['look-pandan', 'Pandan nojito on a table among banana leaves'],
  ['look-ube', 'Ube colada with whipped coconut cream'], ['det-mango', 'Chilli salt on the rim of a mango drink'],
  ['look-kape', 'Barako martini on a wooden bar'], ['det-pandan', 'Fresh mint going into a green drink'],
  ['det-pakwan', 'Crushed ice and watermelon in a cold glass'], ['det-kape', 'Coffee cocktail being strained into a glass'], ['det-ube', 'Toasted coconut on whipped cream'], ['work-row', 'Five of the drinks in a row on the bar'],
];
