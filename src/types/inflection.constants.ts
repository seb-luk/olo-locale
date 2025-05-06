import { Aspect, Modus, Person, Tempus, Voice } from './inflection-verb.constants.ts';
import { Casus, Genus, Numerus } from './inflection-noun.constants.ts';

import { LocaleCode } from './locale.constants.ts';

/**
 * @internal
 * Defines mappings for grammatical categories (genus, numerus, casus, voice, modus, tempus, aspect, person)
 * specific to the English language. This is used to simplify or substitute grammatical forms
 * that might exist in a general model but are not distinct in English.
 * For example, it maps all genders to `Genus.neutrum`.
 */
const englishInflections = {
  genus: {
    [Genus.animatus]: Genus.neutrum,
    [Genus.communis]: Genus.neutrum,
    [Genus.femininum]: Genus.neutrum,
    [Genus.inanimatus]: Genus.neutrum,
    [Genus.masculinum]: Genus.neutrum,
    [Genus.neutrum]: Genus.neutrum,
  },
  numerus: {
    [Numerus.distributivePlural]: Numerus.plural,
    [Numerus.dual]: Numerus.plural,
    [Numerus.paucal]: Numerus.plural,
    [Numerus.plural]: Numerus.plural,
    [Numerus.singular]: Numerus.singular,
    [Numerus.singulative]: Numerus.plural,
    [Numerus.superplural]: Numerus.plural,
    [Numerus.trial]: Numerus.plural,
  },
  casus: {
    [Casus.ablativ]: Casus.accusativ,
    [Casus.accusativ]: Casus.accusativ,
    [Casus.dativ]: Casus.accusativ,
    [Casus.genitiv]: Casus.genitiv,
    [Casus.instrumental]: Casus.accusativ,
    [Casus.locativ]: Casus.accusativ,
    [Casus.nominativ]: Casus.nominativ,
    [Casus.vocativ]: Casus.accusativ,
  },
  voice: {
    [Voice.active]: Voice.active,
    [Voice.antipassive]: Voice.active,
    [Voice.middle]: Voice.active,
    [Voice.passive]: Voice.passive,
  },
  modus: {
    [Modus.indicativ]: Modus.indicativ,
    [Modus.energikus]: Modus.indicativ,
    [Modus.admirativ]: Modus.indicativ,
    [Modus.coniunctivus]: Modus.coniunctivus,
    [Modus.konditionalis]: Modus.konditionalis,
    [Modus.optativ]: Modus.imperative,
    [Modus.desiderativ]: Modus.imperative,
    [Modus.hortativ]: Modus.imperative,
    [Modus.imperative]: Modus.imperative,
    [Modus.jussiv]: Modus.imperative,
    [Modus.nezessitativ]: Modus.imperative,
    [Modus.hypothetical]: Modus.coniunctivus,
    [Modus.potentialis]: Modus.coniunctivus,
    [Modus.presumptiv]: Modus.coniunctivus,
    [Modus.dubitativ]: Modus.coniunctivus,
    [Modus.relativus]: Modus.coniunctivus,
    [Modus.interrogativ]: Modus.coniunctivus,
  },
  tempus: {
    [Tempus.plusquamperfect]: Tempus.past,
    [Tempus.past]: Tempus.past,
    [Tempus.present]: Tempus.present,
    [Tempus.future]: Tempus.future,
  },
  aspect: {
    [Aspect.perfect]: Aspect.perfect,
    [Aspect.imperfect]: Aspect.imperfect,
    [Aspect.stative]: Aspect.stative,
    [Aspect.progressive]: Aspect.progressive,
  },
  person: {
    [Person.first]: Person.first,
    [Person.second]: Person.second,
    [Person.third]: Person.third,
  },
}

/**
 * @internal
 * Defines mappings for grammatical categories (genus, numerus, casus, voice, modus, tempus, aspect, person)
 * specific to the German language. This is used to simplify or substitute grammatical forms
 * that might exist in a general model but are not distinct in German.
 * For example, it maps various plural forms to `Numerus.plural`.
 */
const germanInflections = {
  genus: {
    [Genus.animatus]: Genus.neutrum,
    [Genus.communis]: Genus.neutrum,
    [Genus.femininum]: Genus.femininum,
    [Genus.inanimatus]: Genus.neutrum,
    [Genus.masculinum]: Genus.masculinum,
    [Genus.neutrum]: Genus.neutrum,
  },
  numerus: {
    [Numerus.distributivePlural]: Numerus.plural,
    [Numerus.dual]: Numerus.plural,
    [Numerus.paucal]: Numerus.plural,
    [Numerus.plural]: Numerus.plural,
    [Numerus.singular]: Numerus.singular,
    [Numerus.singulative]: Numerus.plural,
    [Numerus.superplural]: Numerus.plural,
    [Numerus.trial]: Numerus.plural,
  },
  casus: {
    [Casus.ablativ]: Casus.accusativ,
    [Casus.accusativ]: Casus.accusativ,
    [Casus.dativ]: Casus.dativ,
    [Casus.genitiv]: Casus.genitiv,
    [Casus.instrumental]: Casus.accusativ,
    [Casus.locativ]: Casus.accusativ,
    [Casus.nominativ]: Casus.nominativ,
    [Casus.vocativ]: Casus.accusativ,
  },
  voice: {
    [Voice.active]: Voice.active,
    [Voice.antipassive]: Voice.active,
    [Voice.middle]: Voice.active,
    [Voice.passive]: Voice.passive,
  },
  modus: {
    [Modus.indicativ]: Modus.indicativ,
    [Modus.energikus]: Modus.indicativ,
    [Modus.admirativ]: Modus.indicativ,
    [Modus.coniunctivus]: Modus.coniunctivus,
    [Modus.konditionalis]: Modus.konditionalis,
    [Modus.optativ]: Modus.indicativ,
    [Modus.desiderativ]: Modus.indicativ,
    [Modus.hortativ]: Modus.indicativ,
    [Modus.imperative]: Modus.indicativ,
    [Modus.jussiv]: Modus.indicativ,
    [Modus.nezessitativ]: Modus.indicativ,
    [Modus.hypothetical]: Modus.coniunctivus,
    [Modus.potentialis]: Modus.coniunctivus,
    [Modus.presumptiv]: Modus.coniunctivus,
    [Modus.dubitativ]: Modus.coniunctivus,
    [Modus.relativus]: Modus.coniunctivus,
    [Modus.interrogativ]: Modus.coniunctivus,
  },
  tempus: {
    [Tempus.plusquamperfect]: Tempus.plusquamperfect,
    [Tempus.past]: Tempus.past,
    [Tempus.present]: Tempus.present,
    [Tempus.future]: Tempus.future,
  },
  aspect: {
    [Aspect.perfect]: Aspect.perfect,
    [Aspect.imperfect]: Aspect.perfect,
    [Aspect.stative]: Aspect.perfect,
    [Aspect.progressive]: Aspect.perfect,
  },
  person: {
    [Person.first]: Person.first,
    [Person.second]: Person.second,
    [Person.third]: Person.third,
  },
}

/**
 * Provides locale-specific mappings for grammatical inflection categories.
 * For each supported `LocaleCode`, this map defines how the full set of theoretical
 * grammatical categories (like `Genus`, `Numerus`, `Casus`, `Voice`, `Modus`, `Tempus`, `Aspect`, `Person`)
 * should be mapped or simplified to the categories actually relevant or distinct in that language.
 * This allows a common inflection model to be adapted to the specifics of English and German.
 */
export const LanguageInflectionMap: {
  [key in LocaleCode]: {
    genus: { [key in Genus]: Genus },
    numerus: { [key in Numerus]: Numerus },
    casus: { [key in Casus]: Casus }
    voice: { [key in Voice]: Voice },
    modus: { [key in Modus]: Modus },
    tempus: { [key in Tempus]: Tempus },
    aspect: { [key in Aspect]: Aspect },
    person: { [key in Person]: Person },
  }
} = {
  [LocaleCode.enGB]: englishInflections,
  [LocaleCode.enUS]: englishInflections,
  [LocaleCode.deAT]: germanInflections,
  [LocaleCode.deCH]: germanInflections,
  [LocaleCode.deDE]: germanInflections,
}
