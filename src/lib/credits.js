// Every credit on the site, in one place. The anatomy is real data and the backgrounds follow open-licence pieces, all
// used under their licences; the wording follows prep/README.md exactly. The credits page lists them by page, and each
// page ends with a link to its own entry there (CC BY 4.0 s3(a)(2) allows credit by a link to a page that holds it).

export const HOME = [
  'MNI ICBM 152 2009c template, Copyright (C) 1993-2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University.',
  'Tracts adapted from the HCP-1065 tractography atlas (Yeh FC, Nat Commun 13, 4933, 2022), CC BY-SA 4.0. Data were provided by the Human Connectome Project, WU-Minn Consortium.',
  'Heart adapted from BodyParts3D, (c) The Database Center for Life Science.',
  'The scribbles behind the page follow Jaume Sánchez’s Curl Scribbles (Codevember 2017), written afresh.',
];

// The neurons at the edges of every page, and where their headlines come from.
export const WORLD = [
  'Neurons adapted from the H01 dataset (Shapson-Coe et al., Science 2024; Lichtman Lab, Harvard, and Google), CC BY 4.0: proofread cells 1930502394, 4582188328, 4188575291 and 3955003482, seen flat, turned, with the shortest twigs left off.',
  'Headlines: papers from Europe PMC, trials from ClinicalTrials.gov, laureates from the Nobel Prize API. They are chosen automatically by journal, citations and date, link to their publishers, and are not endorsements.',
];

export const ART = {
  heart: ['Heart adapted from BodyParts3D, (c) The Database Center for Life Science.', 'Pulse rings adapted from Jaume Sánchez’s DOF Tunnel (Codevember 2016), CC BY 4.0.'],
  eyes: ['Eyes adapted from the Human Reference Atlas 3D reference organs (NIH 3D 3DPX-020998 and 3DPX-020999), created from the Visible Human Male, National Library of Medicine. CC BY 4.0.', 'The bonfire is adapted from Jaume Sánchez’s Whirly Bonfire (Codevember 2017), CC BY 4.0; noise by Ashima Arts (MIT).'],
  arcuate: ['Tract adapted from the HCP-1065 tractography atlas (Yeh FC, Nat Commun 13, 4933, 2022), CC BY-SA 4.0. Data were provided by the Human Connectome Project, WU-Minn Consortium.', 'MNI ICBM 152 2009c template, Copyright (C) 1993-2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University.', 'The flowing line ribbons follow Jaume Sánchez’s Strange Attractors (Codevember 2016), CC BY 4.0.'],
  callosum: ['Tract adapted from the HCP-1065 tractography atlas (Yeh FC, Nat Commun 13, 4933, 2022), CC BY-SA 4.0. Data were provided by the Human Connectome Project, WU-Minn Consortium.', 'The fluid follows Pavel Dobryakov’s WebGL Fluid Simulation (MIT).'],
  pair: ['Neurons and synapses from the H01 dataset (Shapson-Coe et al., Science 2024; Lichtman Lab, Harvard, and Google), CC BY 4.0: proofread cell 1900905433 and the cell it synapses onto, 1332939895, an automated reconstruction.', 'The particle stream follows Jaume Sánchez’s Plasma waves (Codevember 2017), CC BY 4.0.'],
  neuron: ['Neuron and cell positions from the H01 dataset (Shapson-Coe et al., Science 2024; Lichtman Lab, Harvard, and Google), CC BY 4.0.', 'The deep field follows Jaume Sánchez’s Starfield (Codevember 2016), CC BY 4.0.'],
  lungs: ['Lungs adapted from the Human Reference Atlas 3D reference organs (NIH 3D 3DPX-021008), created from the Visible Human Female, National Library of Medicine. CC BY 4.0.', 'The glowing lines are adapted from Jaume Sánchez’s Lines (Codevember 2016), CC BY 4.0.'],
  hands: ["Hands adapted from 3D scans of plaster casts of Abraham Lincoln's hands, after Leonard Wells Volk, 1860. National Portrait Gallery, Smithsonian Institution, CC0.", 'Flow lines adapted from Jaume Sánchez’s Lines on a sphere (Codevember 2016), CC BY 4.0. Noise by Ashima Arts (MIT).'],
};

// The share-alike note that goes with an entry: the home page and About adapt the tracts and the heart; Writing and
// Collaborate adapt tracts only.
export function shareAlike(art) {
  if (!art || art === 'heart') return 'The adapted tract and heart files are offered under the same share-alike terms.';
  if (art === 'arcuate' || art === 'callosum') return 'The adapted tract files are offered under the same share-alike terms.';
  return null;
}
