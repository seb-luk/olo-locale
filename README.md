# olo-locale

Find the locale that fits a request best, out of the ones your app supports. Choose the right form of a word for a count, a case and a gender, including gender-inclusive forms. It uses `Intl.Locale` and `Intl.PluralRules`, and runs in Node and the browser. It has no dependencies, apart from `zod` for `olo-locale/word`.

> [!NOTE]
> This repository is a public distribution mirror of `olo-locale`. Core development takes place in a private monorepo; commits here correspond to tagged releases and verified syncs.

## Installation

```sh
npm install olo-locale
```

## Define your locales

A locale is a BCP 47 tag in canonical form, such as `'de-CH'`. Your app says which ones it supports, which one is the default, and where each one falls back to:

```ts
import { defineLocales, type LocaleOf } from 'olo-locale';

export class AppLocale extends defineLocales({
  supported: ['en-GB', 'en-US', 'de-DE', 'de-AT', 'de-CH'],
  default: 'en-GB',
  fallbacks: { 'en-US': 'en-GB', 'de-AT': 'de-DE', 'de-CH': 'de-DE' },
}) {}

export type AppTag = LocaleOf<typeof AppLocale>; // 'en-GB' | 'en-US' | 'de-DE' | 'de-AT' | 'de-CH'
```

- The first supported locale of a language is its **language default**. A request for `'de'` alone means `de-DE`.
- A locale only falls back where `fallbacks` says. `de-DE` never falls back to `de-CH`, whatever the order of `supported`.
- `defineLocales` throws a `TypeError` if a tag isn't in canonical form (`'de-ch'`), if the default isn't supported, or if the fallbacks name an unsupported locale or form a cycle.

The same five locales ship as `oloteoLocales`, which you can use as they are or change:

```ts
class AppLocale extends defineLocales({ ...oloteoLocales, default: 'de-DE' }) {}
```

## Read a locale

`from` reads a tag in any case and with `_`. It returns `undefined` for anything that isn't supported, never the default:

```ts
AppLocale.from('DE_ch'); // 'de-CH'
AppLocale.from('de'); // 'de-DE', the language default
AppLocale.from('fr-FR'); // undefined
AppLocale.is('de-CH'); // true, for a supported tag in canonical form

AppLocale.language('de-CH'); // 'de'
AppLocale.region('de-CH'); // 'CH'
```

`from` and `is` fit into a schema: parse with `from` before validation, and check with `is`.

An instance throws a `TypeError` for an unsupported locale, and is plain text in JSON:

```ts
const locale = new AppLocale('de-ch');
locale.data; // 'de-CH'
locale.language; // 'de'
JSON.stringify({ locale }); // '{"locale":"de-CH"}'
```

## Negotiate

`request` builds the list of supported locales someone accepts, best first. It always ends with the default. It takes an `Accept-Language` header, with its q-values, or a list of tags, for example from a URL, a subdomain or user settings:

```ts
const request = AppLocale.request('de-CH,de;q=0.9,en;q=0.8'); // ['de-CH', 'de-DE', 'en-GB']
AppLocale.request(['de-AT', 'en']); // ['de-AT', 'de-DE', 'en-GB']
AppLocale.request(['de-LI']); // ['de-DE', 'en-GB']: not supported, so its language default
AppLocale.request(); // ['en-GB']
```

A request is a plain, frozen array. `match` finds the first locale of the request that is available. The order of the request decides:

```ts
AppLocale.match(request, ['en-GB', 'de-DE']); // 'de-DE'
AppLocale.match(['de-DE', 'en-GB'], ['de-CH']); // undefined: de-CH wasn't asked for
```

`pick` takes a value from a map by locale or by language. For each locale of the request, the tag comes before its language. A single tag is turned into its request first:

```ts
const term = { de: 'Begriff', 'de-CH': 'Begriff (CH)', en: 'term' };
AppLocale.pick(term, 'de-CH'); // 'Begriff (CH)'
AppLocale.pick(term, 'de-AT'); // 'Begriff'
AppLocale.pick({ en: 'term' }, 'de-AT'); // 'term', through the default
```

Without a definition, `canonicalTag` writes any valid tag in canonical form, and `parseAcceptLanguage` reads all tags of a header:

```ts
canonicalTag('zh_hant_tw'); // 'zh-Hant-TW'
parseAcceptLanguage('en;q=0.8, fr-CA, *'); // ['fr-CA', 'en']
```

## Grammar

`olo-locale/grammar` chooses the form of a word. Write down the forms a noun has, by case, number and gender:

```ts
import { type Declination, decline } from 'olo-locale/grammar';

const teacher: Declination = {
  nominativ: {
    singular: { masculinum: ['der', 'Lehrer'], femininum: ['die', 'Lehrerin'] },
    plural: { masculinum: ['die', 'Lehrer'], femininum: ['die', 'Lehrerinnen'] },
  },
  dativ: {
    plural: { masculinum: ['den', 'Lehrern'], femininum: ['den', 'Lehrerinnen'] },
  },
};

decline(teacher, 'de', { count: 3, casus: 'dativ' }); // ['den', 'Lehrern/Lehrerinnen']
decline(teacher, 'de', { count: 1 }); // ['der/die', 'Lehrer:in']
decline(teacher, 'de', { count: 1, genus: 'femininum', inclusive: false }); // ['die', 'Lehrerin']
```

- **The count chooses the number** through `Intl.PluralRules`, so it is right for each language: 0 is plural in German and singular in French.
- **The inflection is reduced to the forms the language has.** A vocative in German is looked up as an accusative, a dual as a plural.
- **A gender-inclusive form is built** if no genus is asked for, or a male or female one, and the declination has a male and a female form. Pass `inclusive: false` for the form of the genus, and `suffixDivider` or `wordDivider` for other dividers.
- **Incomplete data still gives a form.** If the case and number aren't there, `decline` takes the nominative singular. If there is no form at all, it returns `undefined`.

`conjugate` does the same for verbs. If a form is missing, it gives up the genus, number, person, aspect, tense, mood and voice, in that order:

```ts
conjugate(go, 'en', { person: 'third', count: 1 }); // ['goes']
```

The parts are exported as well:

```ts
numerusFor('ru', 3); // 'paucal'
reduceInflection('de', { casus: 'vocativ', numerus: 'dual' }); // { casus: 'accusativ', numerus: 'plural' }
genderInclusive('de', ['Ärztin'], ['Arzt']); // ['Arzt/Ärztin']
genderInclusive('de', ['Lehrerin'], ['Lehrer'], { suffixDivider: '*' }); // ['Lehrer*in']
```

The categories are constant objects, like the enums of 0.1, with a description of every key: `Genus`, `Numerus`, `Casus`, `Voice`, `Modus`, `Tempus`, `Aspect`, `Person` and `Nonfinity`, and `WordClass`, which says whether a word is declined (`substantivum`, `adiectivum`, …), conjugated (`verbum`) or not inflected (`adverbium`, …). Each has a type of the same name and a guard such as `isGenus`. The values are plain strings: `Genus.femininum === 'femininum'`, and `Object.values(Genus)` lists them all. German and English have rules for reducing and German for gender-inclusive forms. Other languages get their inflection unchanged, and `genderInclusive` returns `undefined` for them.

## Words

`olo-locale/word` keeps a word together with its word class and its forms, with the fields of the old `Word` of the Oloteo libraries, as plain JSON that can be stored or written by hand. It needs [`zod`](https://zod.dev) as a peer dependency, which the other entry points don't:

```sh
npm install olo-locale zod
```

```ts
import { Word } from 'olo-locale/word';

const content = new Word({ unmarked: ['Inhalt'], class: 'substantivum', locale: 'de-DE', genus: ['masculinum'] });

content.inflect({ casus: 'genitiv', determiner: true }); // 'des Inhalts'
content.inflect({ locale: 'de-CH', casus: 'dativ', count: 3 }); // 'Inhalten'
content.inflect({ locale: 'en-GB' }); // throws a TypeError: the word is German

const tree = new Word({
  unmarked: ['Baum'],
  class: 'substantivum',
  genus: ['masculinum'],
  declination: { nominativ: { plural: { masculinum: ['die', 'Bäume'] } } },
});
tree.inflect({ locale: 'de', casus: 'dativ', count: 2 }); // 'Bäumen', for a word without a locale
```

- **The fields:** `unmarked`, the word in parts that are joined without a space, `class`, a `WordClass`, `locale`, a language tag such as `'de-CH'`, `genus`, a list of genders, and `declination` or `conjugation`. The word class decides which of the two a word may have: a declined class (`substantivum`, `adiectivum`, `participium`, `numerale`, `determinativum`, `pronomen`) a `declination`, `verbum` a `conjugation`, and the uninflected classes (`adverbium`, `adpositio`, `coniunctio`) neither.
- **A noun with a `genus` gets its forms from the rules of its language,** for its first genus. German and English have rules. An irregular plural, such as "Bäume", goes into the nominative plural of its `declination`, and the rules build the other plural cases from it. Other cells of the `declination` replace the ones the rules get wrong, such as the weak "des Menschen". A noun without a `genus` uses its `declination` as it is.
- **`inflect` works in the word's `locale`.** A `locale` in the request has to have the same language: a `de-CH` word fits a `de-DE` request, and an `en-GB` request throws a `TypeError`, because the caller asked for the wrong word. A word without a locale needs one in the request, or `inflect` throws a `TypeError` too. The schema reads the locale with `canonicalTag`, so `'de_ch'` becomes `'de-CH'`.
- **`inflect` uses `decline` or `conjugate`,** with the same request and the same fallbacks, and returns the text. `nonfinity` asks a verb for a form such as `particip`. A noun comes without its determiner, unless `determiner` is `true`. Without a form that fits, it returns the unmarked text, which `Word.text` gives too.
- **The constructor checks raw data** and throws a `ZodError` with the path of every error. `WordSchema` is the schema itself, to put into the schemas of other data, and `DeclinationSchema` and `ConjugationSchema` check the forms alone.
- **The tools also work on plain, validated data,** without an instance: `Word.inflect(data, { locale: 'de', casus: 'genitiv' })`, `Word.declination(data, 'de')`, `words.filter(Word.isDeclined)`.

`nounDeclination` in `olo-locale/grammar` is the rule itself, for code that doesn't use `Word`:

```ts
nounDeclination('de', { text: 'Anfrage', genus: 'femininum' })?.dativ?.plural; // { femininum: ['den', 'Anfragen'] }
```

The rules build the definite article, `-(e)s` in the genitive singular of masculine and neuter nouns, `-n` in the dative plural, and the regular plural: `-(e)n` for feminine nouns, `-e` for others, nothing after `-er`, `-el` and `-en` in German, and `-s`, `-es` or `-ies` in English.

## Moving from 0.2 to 0.3

`Word` in `olo-locale/word` has the fields of the old `Word` of the Oloteo libraries now:

| 0.2.2 | 0.3 |
| --- | --- |
| `text: 'Inhalt'` | `unmarked: ['Inhalt']`, the word in parts |
| `forms` with a `Declination` | `declination` |
| `forms` with a `Conjugation` | `conjugation` |
| No gender | `genus`, a list of genders |
| No locale | `locale`, an optional language tag, the old `language`. A locale asked for has to have the same language. |
| `inflect(word, language, request)` | `inflect(word, { locale, …request })`. A word with a locale needs none in the request. |
| Every form written out | A noun with `genus: ['masculinum']` gets its forms from the rules. `declination` only holds the cells that the rules get wrong. |
| `DeclinedWordData`, `ConjugatedWordData` | `WordData`. `Word.isDeclined` and `Word.isConjugated` return a boolean. |

## Moving from 0.1 to 0.2

| 0.1 | 0.2 |
| --- | --- |
| `Language`, `Region`, `LocaleCode`, `ExtendedLocale` | The tags of your definition, and `LocaleOf` |
| `DefaultLocale`, `DefaultLocaleLocale`, `DefaultLanguageLocale`, `DefaultRegionLocale` | `defineLocales`, or the preset `oloteoLocales` |
| `new Locale('fr')` gave `en-GB` | `from` gives `undefined`, and the constructor throws |
| `new Locale('CH')` and `isSame('CH')` read a region | A region alone is not a locale |
| `Locale.toJSON()`: `{ locale, language, region, availableLocales }` | The tag. `from` doesn't read the old object. `availableLocales` belongs to your entity. |
| `LocaleRequest` | `request()`, a plain array |
| `isFit()`, a 1-based index, in the order of the available locales | `match()`, the locale, in the order of the request |
| `Localization.expandLanguageToLocaleMap`, `expandRegionToLocaleMap` | `pick()` |
| `Localization.convertLocaleToLanguage`, `convertLocaleToRegion` | `language()`, `region()` |
| `Genderer`, `GermanGenderer`, `EnglishGenderer`, `Localization.getGenderer` | `genderInclusive()`, with dividers per call |
| `GENDER_WORD_DIVIDER`, `GENDER_SYLLABLES_DIVIDER`, `setGenderDividers` | `wordDivider` and `suffixDivider` options |
| `Genus.femininum === 'FEMININUM'` and the other enums | `Genus.femininum === 'femininum'`, in `olo-locale/grammar` |
| `Nonfinity.infinitiv === 0` | `Nonfinity.infinitiv === 'infinitiv'` |
| `DeclinationItem` | `WordForm` |
| `LanguageInflectionMap` | `reduceInflection()` |
| `LanguageElasticConfiguration`, `LanguageConfiguration` | Removed. They belong to the app that runs the search. |

## Development

```sh
npm install
npm test
npm run typecheck
npm run build
```
