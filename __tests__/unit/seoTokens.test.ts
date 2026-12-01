import { describe, expect, it } from 'vitest';
import { plainText, resolveTokens, type TextTokens } from '@/app/(public)/[locale]/_components/seo/SeoBlocks';

const NBSP = '\u00a0';

const base: TextTokens = {
  minPrice: 300,
  maxPrice: 3000,
  fleetMin: 300,
  vehicleCount: 19,
  modelCount: 19,
  prices: { 'fiat-500': 300, 'porsche-macan': 1800, 'sans-tarif': 0 },
  longPrices: { 'fiat-500': 280 },
  cautions: { 'porsche-macan': 35000, 'fiat-500': 0 },
  locale: 'fr',
};

const en: TextTokens = { ...base, locale: 'en' };
const ar: TextTokens = { ...base, locale: 'ar' };

describe('jetons de prix calculés : montant avec son unité', () => {
  it('calcule le total d\'une location courte avec le tarif de 5 à 10 jours', () => {
    expect(resolveTokens('{total:5:fiat-500}', base)).toBe(`1${NBSP}500${NBSP}DH`);
    expect(resolveTokens('{total:5:fiat-500}', en)).toBe(`1,500${NBSP}MAD`);
    expect(resolveTokens('{total:5:fiat-500}', ar)).toBe(`1${NBSP}500${NBSP}درهم`);
  });

  it('calcule le total au-delà de 10 jours avec le tarif longue durée de la base', () => {
    expect(resolveTokens('{total:30:fiat-500}', base)).toBe(`8${NBSP}400${NBSP}DH`);
  });

  it('retombe sur le tarif de 5 à 10 jours si aucun tarif longue durée n\'existe', () => {
    expect(resolveTokens('{total:30:porsche-macan}', base)).toBe(`54${NBSP}000${NBSP}DH`);
    expect(resolveTokens('{long:porsche-macan}', base)).toBe(`1${NBSP}800${NBSP}DH`);
  });

  it('affiche la caution présente avec séparateur de milliers et unité, dans les 3 langues', () => {
    expect(resolveTokens('à partir de {caution:porsche-macan}', base)).toBe(`à partir de 35${NBSP}000${NBSP}DH`);
    expect(resolveTokens('from {caution:porsche-macan}', en)).toBe(`from 35,000${NBSP}MAD`);
    expect(resolveTokens('ابتداءً من {caution:porsche-macan}', ar)).toBe(`ابتداءً من 35${NBSP}000${NBSP}درهم`);
  });

  it('écrit « sur demande » pour une caution à 0, jamais « 0 DH » ni l\'unité seule', () => {
    expect(resolveTokens('à partir de {caution:fiat-500}', base)).toBe('à partir de sur demande');
    expect(resolveTokens('from {caution:fiat-500}', en)).toBe('from on request');
    expect(resolveTokens('ابتداءً من {caution:fiat-500}', ar)).toBe('ابتداءً من عند الطلب');
  });

  it('écrit « sur demande » pour un modèle inconnu, dans les 3 langues', () => {
    const text = '{caution:inconnu}|{long:inconnu}|{total:5:inconnu}';
    expect(resolveTokens(text, base)).toBe('Sur demande|sur demande|sur demande');
    expect(resolveTokens(text, en)).toBe('On request|on request|on request');
    expect(resolveTokens(text, ar)).toBe('عند الطلب|عند الطلب|عند الطلب');
  });

  it('met une majuscule en début de cellule ou de phrase', () => {
    expect(resolveTokens('{caution:inconnu}', base)).toBe('Sur demande');
    expect(resolveTokens('Tarif connu. {total:5:inconnu}', en)).toBe('Tarif connu. On request');
  });

  it('donne un texte propre aux données structurées FAQPage', () => {
    const answer = "La caution du **Macan** est à partir de {caution:porsche-macan}, voir [le tableau](route:tarifs).";
    expect(plainText(answer, base)).toBe(`La caution du Macan est à partir de 35${NBSP}000${NBSP}DH, voir le tableau.`);
    expect(plainText('Caution : {caution:inconnu}.', base)).toBe('Caution : sur demande.');
  });
});

describe('jetons historiques : nombre seul, unité écrite dans le contenu', () => {
  it('garde les jetons historiques inchangés', () => {
    expect(resolveTokens('{minPrice} {price:fiat-500}', base)).toBe('300 300');
    expect(resolveTokens('dès {price:porsche-macan} DH par jour', base)).toBe('dès 1800 DH par jour');
    expect(resolveTokens('from {price:fiat-500} MAD/day', en)).toBe('from 300 MAD/day');
  });

  it('retire l\'unité écrite après un tarif absent ou nul, dans les 3 langues', () => {
    expect(resolveTokens('dès {price:inconnu} DH par jour, livraison', base)).toBe('dès sur demande, livraison');
    expect(resolveTokens('Fiat ({price:sans-tarif} DH/jour)', base)).toBe('Fiat (sur demande)');
    expect(resolveTokens('from {price:inconnu} MAD per day', en)).toBe('from on request');
    expect(resolveTokens('ابتداءً من {price:inconnu} درهم في اليوم', ar)).toBe('ابتداءً من عند الطلب');
  });
});
