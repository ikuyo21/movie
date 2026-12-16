/**
 * Serials and series, in the same shape as selection.mjs, with one entry per episode.
 * `cover` is the number of the episode whose still stands for the whole series.
 */

const silentTinted = { sound: 'silent', colour: 'tinted' };

export const series = [
  {
    id: 'les-vampires-1915',
    title: 'Les Vampires',
    wikidata: 'Q602998',
    genres: ['crime'],
    ...silentTinted,
    tint: 'rose',
    cover: 2,
    synopsis:
      'A journalist and his friend go after the Vampires, a criminal gang working under Paris. Louis Feuillade’s ten-part serial, with Musidora as Irma Vep.',
    episodes: [
      { title: 'The Severed Head', originalTitle: 'La Tête coupée', year: 1915, file: 'Les Vampires - La tête coupée (1915).webm', still: 820, tint: 'night' },
      { title: 'The Ring That Kills', originalTitle: 'La Bague qui tue', year: 1915, file: 'Les Vampires - La Bague qui tue (1915).webm', still: 268, crop: [0.012, 0.02, 0.976, 0.96], tint: 'rose' },
      { title: 'The Red Codebook', originalTitle: 'Le Cryptogramme rouge', year: 1915, file: 'Les Vampires - Le Cryptogramme rouge (1915).webm', still: 329, tint: 'night' },
      { title: 'The Spectre', originalTitle: 'Le Spectre', year: 1916, file: 'Les Vampires - Le Spectre (1916).webm', still: 611, tint: 'night' },
      { title: 'Dead Man’s Escape', originalTitle: 'L’Évasion du mort', year: 1916, file: "Les Vampires - L'Evasion du mort (1916).webm", still: 1767, tint: 'ember' },
      { title: 'Hypnotic Eyes', originalTitle: 'Les Yeux qui fascinent', year: 1916, file: 'Les Vampires - Les Yeux qui fascinent (1916).webm', still: 1414, tint: 'ember' },
      { title: 'Satanas', originalTitle: 'Satanas', year: 1916, file: 'Les Vampires - Satanas(1916).webm', still: 354, tint: 'ember' },
      { title: 'The Thunder Master', originalTitle: 'Le Maître de la foudre', year: 1916, file: 'Les Vampires - Le Maître de la foudre (1916).webm', still: 1315, tint: 'spring' },
      { title: 'The Poisoner', originalTitle: 'L’Homme des poisons', year: 1916, file: "Les Vampires - L'Homme des poisons (1916).webm", still: 1566, tint: 'night' },
      { title: 'The Terrible Wedding', originalTitle: 'Les Noces sanglantes', year: 1916, file: 'Les Vampires - Les Noces sanglantes (1916).webm', still: 2422, crop: [0.128, 0.01, 0.748, 0.98], tint: 'night' },
    ],
  },
  {
    id: 'judex-1916',
    title: 'Judex',
    wikidata: 'Q1632283',
    genres: ['crime', 'adventure'],
    ...silentTinted,
    tint: 'night',
    cover: 10,
    synopsis:
      'A caped avenger goes after the corrupt banker who ruined his family, then falls in love with the banker’s daughter. Twelve parts by Louis Feuillade.',
    episodes: [
      { title: 'The Mysterious Shadow', originalTitle: 'L’Ombre mystérieuse', file: "Judex - Episode 01 - L'Ombre mystérieuse (1916).webm", still: 853, tint: 'night' },
      { title: 'The Atonement', originalTitle: 'L’Expiation', file: "Judex - Episode 02 - L'Expiation (1916).webm", still: 706, tint: 'rust' },
      { title: 'The Fantastic Dog Pack', originalTitle: 'La Meute fantastique', file: 'Judex - Episode 03 - La Meute fantastique (1916).webm', still: 754, tint: 'lamplight' },
      { title: 'The Secret of the Tomb', originalTitle: 'Le Secret de la tombe', file: 'Judex - Episode 04 - Le Secret de la tombe (1916).webm', still: 680, tint: 'straw' },
      { title: 'The Tragic Mill', originalTitle: 'Le Moulin tragique', file: 'Judex - Episode 05 - Le moulin tragique (1916).webm', still: 1152, tint: 'verdigris' },
      { title: 'The Licorice Kid', originalTitle: 'Le Môme Réglisse', file: 'Judex - Episode 06 - Le Môme Réglisse.webm', still: 462, tint: 'straw' },
      { title: 'The Woman in Black', originalTitle: 'La Femme en noir', file: 'Judex - Episode 07 - La Femme en noir (1916).webm', still: 603, tint: 'lamplight' },
      { title: 'The Tunnels of the Red Castle', originalTitle: 'Les Souterrains du Château-Rouge', file: 'Judex - Episode 08- Les Souterrains du château rouge (1916) .webm', still: 779, tint: 'lamplight' },
      { title: 'When the Child Appeared', originalTitle: 'Lorsque l’enfant parut', file: 'Judex - Episode 09 - When the Child Appears (1916).webm', still: 499, tint: 'straw' },
      { title: 'The Heart of Jacqueline', originalTitle: 'Le Cœur de Jacqueline', file: 'Judex - Episode 10 - Le Coeur de Jacqueline (1916).webm', still: 335, tint: 'night' },
      { title: 'The Water Nymph', originalTitle: 'L’Ondine', file: "Judex - Episode 11 - L'Ondine (1916).webm", still: 679, tint: 'night' },
      { title: 'The Forgiveness of Love', originalTitle: 'Le Pardon d’amour', file: 'Judex - Episode 12 - The Forgiveness of Love (1916).webm', still: 392, tint: 'straw' },
    ],
  },
  {
    id: 'why-we-fight-1942',
    title: 'Why We Fight',
    wikidata: 'Q1771928',
    genres: ['documentary', 'war'],
    sound: 'sound',
    colour: 'black and white',
    cover: 4,
    synopsis:
      'Seven films Frank Capra made for the US War Department to explain the war to new soldiers. They are propaganda, and say who they were made for.',
    episodes: [
      { title: 'Prelude to War', year: 1942, file: 'Why We Fight 1, Prelude to War.ogv', still: 2010, crop: [0.034, 0.015, 0.944, 0.97] },
      { title: 'The Nazis Strike', year: 1943, file: 'Why We Fight- The Nazi Strike.ogv', still: 342, crop: [0.014, 0.01, 0.96, 0.98] },
      { title: 'Divide and Conquer', year: 1943, file: 'Why We Fight.3.Divide And Conquer.webm', still: 1496 },
      { title: 'The Battle of Britain', year: 1943, file: 'Why We Fight 4, The Battle of Britain.ogv', still: 438, crop: [0.016, 0.01, 0.968, 0.98] },
      { title: 'The Battle of Russia', year: 1943, file: 'Why We Fight The Battle of Russia.webm', still: 1692, crop: [0.128, 0.01, 0.748, 0.98] },
      { title: 'The Battle of China', year: 1944, file: 'Why We Fight.6.The Battle Of China.webm', still: 2484 },
      { title: 'War Comes to America', year: 1945, file: 'Why We Fight 7, War Comes to America.ogv', still: 2508, crop: [0.016, 0.01, 0.968, 0.98] },
    ],
  },
  {
    id: 'bobby-bumps-1915',
    title: 'Bobby Bumps',
    wikidata: 'Q3641386',
    genres: ['animation', 'comedy'],
    ...silentTinted,
    tint: 'lamplight',
    cover: 4,
    synopsis:
      'Bobby and his dog Fido get into trouble at home, at the circus and in the street. Earl Hurd patented the clear sheets, called cels, that these cartoons were drawn on.',
    episodes: [
      { title: 'Gets a Substitute', year: 1916, file: 'Bobby Bumps Gets a Substitute (1916).webm', still: 183, crop: [0.052, 0.045, 0.888, 0.915], tint: 'lamplight' },
      { title: 'And His Pointer Pup', year: 1916, file: 'Bobby Bumps and His Pointer Pup (1916).webm', still: 51, crop: [0.044, 0.04, 0.908, 0.93], tint: 'straw' },
      { title: 'Helps Out a Book Agent', year: 1916, file: 'Bobby Bumps Helps Out a Book Agent (1914).webm', still: 51, crop: [0.048, 0.045, 0.892, 0.915] },
      { title: 'At the Circus', year: 1916, file: 'Bobby Bumps at the Circus (1916).webm', still: 113, crop: [0.044, 0.02, 0.92, 0.96], tint: 'lamplight' },
      { title: 'Fly Swatter', year: 1916, file: "Bobby Bumps' Fly Swatter (1916).webm", still: 189, crop: [0.026, 0.05, 0.948, 0.904] },
      { title: 'And the Stork', year: 1916, file: 'Bobby Bumps and the Stork (1916).webm', still: 121, crop: [0.012, 0.012, 0.976, 0.976] },
      { title: 'Adopts a Turtle', year: 1917, file: 'Bobby Bumps Adopts a Turtle (1917).webm', still: 135, crop: [0.04, 0.055, 0.88, 0.9], tint: 'straw' },
    ],
  },
  {
    id: 'caminandes-2013',
    title: 'Caminandes',
    wikidata: 'Q19481039',
    genres: ['animation', 'comedy'],
    sound: 'sound',
    colour: 'colour',
    cover: 3,
    synopsis:
      'Koro the llama wants to be on the other side of things: a road, then a fence. In the last one he wants a berry, and so does a penguin.',
    episodes: [
      { title: 'Llama Drama', year: 2013, file: 'Caminandes- Llama Drama - Short Movie.ogv', still: 22 },
      { title: 'Gran Dillama', year: 2013, file: "Caminandes - Gran Dillama - Blender Foundation's new Open Movie.webm", still: 20 },
      { title: 'Llamigos', year: 2016, file: 'Caminandes 3 - Llamigos - Blender Animated Short.webm', still: 51 },
    ],
  },
];
