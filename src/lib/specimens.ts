import type { AlgorithmId } from './types';

export interface Specimen {
  id: string;
  name: string;
  note: string;
  algorithm: AlgorithmId;
  reference: string;
  query: string;
}

/** β-globin (HBB) start codon, 93 bp, plus the codon-6 A→T sickle variant. */
const HBB =
  'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGG';
const HBB_SICKLE = `${HBB.slice(0, 19)}T${HBB.slice(20)}`;

/** Hand-built synthetic exon, 70 bp, with a six-base in-frame deletion. */
const EXON = 'ATGGCGATCGATTACGCTAGCTAGGCTAACGTTAGCGATCGATCGGCTAGCTAGCATCGATCGTAGCTAG';
const EXON_DELETED = `${EXON.slice(0, 28)}${EXON.slice(34)}`;

/** Synthetic locus carrying the same 12 bp motif three times. */
const LOCUS =
  'CCTGACTTAGGCATTAGCGATTACAGGCTAGCTTACGATCGATTACAGGCTAACGTAGCTAGGCATCGATCGGATTACAGGCTAGCATCGATCGTAGCTAGCTACG';
const MOTIF = 'GATTACAGGCTA';

export const SPECIMENS: Specimen[] = [
  {
    id: 'hbb-sickle',
    name: 'HBB · sickle variant',
    note: '93 bp of human β-globin against the codon-6 A→T variant',
    algorithm: 'smith-waterman',
    reference: HBB,
    query: HBB_SICKLE,
  },
  {
    id: 'exon-deletion',
    name: 'Synthetic exon · 6 bp deletion',
    note: 'A 70 bp exon against a copy missing six internal bases',
    algorithm: 'needleman-wunsch',
    reference: EXON,
    query: EXON_DELETED,
  },
  {
    id: 'motif-repeat',
    name: 'Repeat locus · exact motif',
    note: 'A 106 bp locus searched for a 12 bp motif that appears three times',
    algorithm: 'kmp',
    reference: LOCUS,
    query: MOTIF,
  },
];

export const DEFAULT_SPECIMEN = SPECIMENS[0];
