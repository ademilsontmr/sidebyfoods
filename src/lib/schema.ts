// Structured data. It only repeats what the page shows.
import { imageUrl, amount, grams, name, num, type Food } from './specs.ts';
const HOME = 'https://sidebyfoods.com/';
export const ORG = { '@type': 'Organization', '@id': `${HOME}#organization`, name: 'SideByFoods', url: HOME, logo: { '@type': 'ImageObject', url: `${HOME}logo.png`, width: 512, height: 512 }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: `${HOME}contact/`, availableLanguage: 'English' } };
export const SITE = { '@type': 'WebSite', '@id': `${HOME}#website`, name: 'SideByFoods', url: HOME, inLanguage: 'en-US', publisher: { '@id': ORG['@id'] } };
const foodUrl = (c: Food) => `${HOME}foods/${c.id}/`;
export const foodRef = (c: Food) => ({ '@type': 'Thing', name: name(c), url: foodUrl(c) });
export const listSchema = (label: string, urls: [string, string][]) => ({ '@type': 'ItemList', name: label, numberOfItems: urls.length, itemListElement: urls.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: new URL(u, HOME).href })) });
/** The page repeats a few numbers of one serving. */
export function foodSchema(c: Food, description: string) {
  const of = (key: string, unit: string) => { const v = amount(c, key, 'serving'); return v == null ? undefined : `${num(v)} ${unit}`; };
  return {
    '@type': 'MenuItem', '@id': `${foodUrl(c)}#food`, url: foodUrl(c), name: name(c), description, image: imageUrl(c),
    nutrition: { '@type': 'NutritionInformation', servingSize: c.serving.g === 100 ? '100 g' : `${c.serving.label} (${grams(c.serving.g)})`, calories: `${Math.round(amount(c, 'kcal', 'serving')!)} calories`, proteinContent: of('protein', 'g'), carbohydrateContent: of('carbs', 'g'), fiberContent: of('fiber', 'g'), sugarContent: of('sugar', 'g'), fatContent: of('fat', 'g'), saturatedFatContent: of('sat', 'g'), cholesterolContent: of('chol', 'mg'), sodiumContent: of('sodium', 'mg') },
    mainEntityOfPage: { '@id': `${foodUrl(c)}#webpage` },
  };
}
