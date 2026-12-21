const includes = (values: Readonly<Record<string, string>>, value: unknown): boolean =>
  typeof value === 'string' && Object.values(values).includes(value);

/**
 * In linguistics, a grammatical gender system is a form of noun class system: the division of nouns into classes
 * forms an agreement system with other parts of the language, such as adjectives, articles, pronouns or verbs.
 */
export const Genus = {
  /**
   * A masculine–feminine–neuter system existed, but the distinction between masculine and feminine has been lost
   * in nouns (they have merged into a common gender), though not in pronouns that can follow natural gender.
   */
  communis: 'communis',

  /**
   * Nouns that denote female persons (or animals) are normally feminine. Nouns that denote something without sex,
   * or don't specify the sex of their referent, belong to one of the genders in a way that may appear arbitrary.
   */
  femininum: 'femininum',

  /**
   * Nouns that denote male persons (or animals) are normally masculine. Nouns that denote something without sex,
   * or don't specify the sex of their referent, belong to one of the genders in a way that may appear arbitrary.
   */
  masculinum: 'masculinum',

  /**
   * Nouns whose gender doesn't follow the sex they denote, such as the German "Mädchen" (girl), which is neuter.
   */
  neutrum: 'neutrum',

  /**
   * Nouns that denote animate things (humans and animals) generally belong to one gender,
   * and those that denote inanimate things to another, although there may be exceptions.
   */
  animatus: 'animatus',

  /** Nouns that denote inanimate things, in a system that separates animate from inanimate things. */
  inanimatus: 'inanimatus',
} as const;
/** A grammatical gender. */
export type Genus = (typeof Genus)[keyof typeof Genus];
/** Checks if a value is a `Genus`. */
export const isGenus = (value: unknown): value is Genus => includes(Genus, value);

/**
 * In linguistics, grammatical number is a category of nouns, pronouns, adjectives and verb agreement
 * that expresses count distinctions, such as "one", "two" or "three or more".
 */
export const Numerus = {
  /**
   * In most languages with grammatical number, nouns, and sometimes other parts of speech, have two forms:
   * the singular, for one instance of a concept, and the plural, for more than one.
   */
  singular: 'singular',

  /**
   * Some languages distinguish an unmarked form, the collective, which is indifferent to number,
   * from a marked form for single entities, called the singulative.
   */
  singulative: 'singulative',

  /**
   * Singular and plural, as in English, are not the only possible classification.
   * Another one is singular (one), dual (two) and plural (more than two).
   */
  dual: 'dual',

  /** The trial refers to three items, in contrast to singular (one), dual (two) and plural (four or more). */
  trial: 'trial',

  /** The plural of a noun denotes a quantity greater than the default quantity that the noun represents. */
  plural: 'plural',

  /** The distributive plural is for many instances viewed as independent individuals. */
  distributivePlural: 'distributivePlural',

  /** The paucal is for a few instances, as opposed to many. */
  paucal: 'paucal',

  /** The superplural refers to "a lot of items" or "heaps of items", in contrast to the normal plural. */
  superplural: 'superplural',
} as const;
/** A grammatical number. */
export type Numerus = (typeof Numerus)[keyof typeof Numerus];
/** Checks if a value is a `Numerus`. */
export const isNumerus = (value: unknown): value is Numerus => includes(Numerus, value);

/**
 * Case categorises nouns, pronouns, adjectives, participles and numerals
 * by their syntactic function in a phrase, clause or sentence.
 */
export const Casus = {
  /** The subject of a finite verb. */
  nominativ: 'nominativ',

  /** The possessor of another noun. */
  genitiv: 'genitiv',

  /** The indirect object of a verb. */
  dativ: 'dativ',

  /** The direct object of a transitive verb. */
  accusativ: 'accusativ',

  /** The addressee. */
  vocativ: 'vocativ',

  /** Movement away from something. */
  ablativ: 'ablativ',

  /** A location, physical or in time. */
  locativ: 'locativ',

  /** A means or tool used, or a companion present, while performing an action. */
  instrumental: 'instrumental',
} as const;
/** A grammatical case. */
export type Casus = (typeof Casus)[keyof typeof Casus];
/** Checks if a value is a `Casus`. */
export const isCasus = (value: unknown): value is Casus => includes(Casus, value);

/**
 * Nonfinite verb forms are inflected for neither number nor person,
 * and they can't be the root of an independent clause.
 */
export const Nonfinity = {
  /** The infinitive, a verb form most often used as a nonfinite verb. */
  infinitiv: 'infinitiv',

  /** The participle, a nonfinite verb form with characteristics of both verbs and adjectives. */
  particip: 'particip',

  /** The gerund, a nonfinite verb form that most often, but not only, functions as a noun. */
  gerundus: 'gerundus',

  /**
   * An auxiliary verb adds functional or grammatical meaning to its clause,
   * such as tense, aspect, modality, voice or emphasis.
   */
  auxiliar: 'auxiliar',
} as const;
/** A verb form without person and number. */
export type Nonfinity = (typeof Nonfinity)[keyof typeof Nonfinity];
/** Checks if a value is a `Nonfinity`. */
export const isNonfinity = (value: unknown): value is Nonfinity => includes(Nonfinity, value);

/**
 * The voice of a verb describes the relationship between the action that the verb expresses
 * and the participants identified by its arguments.
 */
export const Voice = {
  /**
   * The subject performs the action or causes what the verb denotes.
   * The active is the most common voice in many languages, the "normal" case.
   */
  active: 'active',

  /** The subject is the theme or patient of the verb. */
  passive: 'passive',

  /** The antipassive deletes or demotes the object of a transitive verb, and promotes the actor to an intransitive subject. */
  antipassive: 'antipassive',

  /** Some languages have a middle voice, a set of forms that differ to some extent from both the active and the passive. */
  middle: 'middle',
} as const;
/** A grammatical voice. */
export type Voice = (typeof Voice)[keyof typeof Voice];
/** Checks if a value is a `Voice`. */
export const isVoice = (value: unknown): value is Voice => includes(Voice, value);

/**
 * Grammatical mood lets speakers express their attitude toward what they are saying:
 * a statement of fact, a desire, a command and so on.
 */
export const Modus = {
  /**
   * The indicative is for statements of fact or strong probability.
   * It is also the default mood for everything that doesn't need a specific one.
   */
  indicativ: 'indicativ',

  /** The energetic expresses a categorical or strong statement. */
  energikus: 'energikus',

  /** The admirative expresses that an event is surprising or amazing, literally or in irony or sarcasm. */
  admirativ: 'admirativ',

  /** The subjunctive indicates the speaker's attitude towards the utterance. */
  coniunctivus: 'coniunctivus',

  /**
   * The conditional is used in conditional sentences, for a proposition whose validity depends on a condition,
   * possibly a counterfactual one.
   */
  konditionalis: 'konditionalis',

  /** The optative indicates a wish or hope regarding an action. */
  optativ: 'optativ',

  /** Where the optative expresses hopes, the desiderative expresses wishes and desires. */
  desiderativ: 'desiderativ',

  /**
   * The hortative expresses a plea, insistence, imploring, self-encouragement, a wish, a desire, an intent,
   * a command, a purpose or a consequence.
   */
  hortativ: 'hortativ',

  /** The imperative forms a command or request. */
  imperative: 'imperative',

  /** The jussive, like the imperative, expresses orders, commands and exhortations, but to a third person not present. */
  jussiv: 'jussiv',

  /** The debitive expresses obligation or duty. */
  nezessitativ: 'nezessitativ',

  /** The hypothetical indicates that a statement isn't true, but could easily have been. */
  hypothetical: 'hypothetical',

  /** The potential indicates that, in the speaker's opinion, the action or occurrence is likely. */
  potentialis: 'potentialis',

  /**
   * The presumptive expresses a presupposition or hypothesis, whatever the facts, and similar attitudes:
   * doubt, curiosity, concern, condition, indifference or inevitability.
   */
  presumptiv: 'presumptiv',

  /** The dubitative expresses the speaker's doubt or uncertainty about the event. */
  dubitativ: 'dubitativ',

  /**
   * The inferential reports an event that wasn't witnessed, without confirming it.
   * In some languages, the same forms also work as admiratives.
   */
  relativus: 'relativus',

  /** The interrogative is the form of a clause typically associated with questions. */
  interrogativ: 'interrogativ',
} as const;
/** A grammatical mood. */
export type Modus = (typeof Modus)[keyof typeof Modus];
/** Checks if a value is a `Modus`. */
export const isModus = (value: unknown): value is Modus => includes(Modus, value);

/** Tense expresses the time an action refers to. */
export const Tempus = {
  /** The pluperfect relates to an action that happened before an already mentioned time in the past. */
  plusquamperfect: 'plusquamperfect',

  /** The past relates to an action that happened earlier than the time under consideration. */
  past: 'past',

  /** The present is used for actions that are happening now. */
  present: 'present',

  /** The future marks an event as not having happened yet, but as expected to happen. */
  future: 'future',
} as const;
/** A grammatical tense. */
export type Tempus = (typeof Tempus)[keyof typeof Tempus];
/** Checks if a value is a `Tempus`. */
export const isTempus = (value: unknown): value is Tempus => includes(Tempus, value);

/** Aspect expresses how an action, event or state extends over time. */
export const Aspect = {
  /** The perfective looks at an event as a complete action. */
  perfect: 'perfect',

  /** The imperfective views an event as unfolding, or as repeated or habitual. */
  imperfect: 'imperfect',

  /** The stative describes a situation as ongoing but not evolving, as well as general truths and aphorisms. */
  stative: 'stative',

  /**
   * The progressive expresses the dynamic quality of actions in progress,
   * where the continuous expresses the state of the subject that continues the action.
   */
  progressive: 'progressive',
} as const;
/** A grammatical aspect. */
export type Aspect = (typeof Aspect)[keyof typeof Aspect];
/** Checks if a value is an `Aspect`. */
export const isAspect = (value: unknown): value is Aspect => includes(Aspect, value);

/** Grammatical person distinguishes the speaker, the addressee and others. */
export const Person = {
  /** The speaker. */
  first: 'first',

  /** The addressee. */
  second: 'second',

  /** Others. */
  third: 'third',
} as const;
/** A grammatical person. */
export type Person = (typeof Person)[keyof typeof Person];
/** Checks if a value is a `Person`. */
export const isPerson = (value: unknown): value is Person => includes(Person, value);

/**
 * In grammar, a word class (or part of speech) is a category of words that have similar grammatical properties.
 * It decides which forms a word has: nouns and the words that agree with them are declined, verbs are conjugated.
 */
export const WordClass = {
  /**
   * A noun generally names an object or a set of objects, such as living creatures, places, actions, qualities,
   * states of existence or ideas. It is declined.
   */
  substantivum: 'substantivum',

  /** An adjective modifies a noun or describes what it refers to. It is declined. */
  adiectivum: 'adiectivum',

  /** A participle is a nonfinite form of a verb that is used like an adjective. It is declined. */
  participium: 'participium',

  /** A numeral describes a numerical quantity, such as "three" or "third". It is declined. */
  numerale: 'numerale',

  /**
   * A determinative occurs with a noun and expresses what the noun refers to in its context, such as an article
   * or a demonstrative. It is declined.
   */
  determinativum: 'determinativum',

  /** A pronoun stands in for a noun or a noun phrase. It is declined. */
  pronomen: 'pronomen',

  /** A verb conveys an action ("read"), an occurrence ("happen") or a state of being ("exist"). It is conjugated. */
  verbum: 'verbum',

  /**
   * An adverb modifies a verb, an adjective, another adverb or a clause, and expresses manner, place, time,
   * frequency or degree. It isn't inflected.
   */
  adverbium: 'adverbium',

  /**
   * An adposition, a preposition or postposition, expresses a relation in space or time ("under", "before")
   * or marks a semantic role ("of", "for"). It isn't inflected.
   */
  adpositio: 'adpositio',

  /** A conjunction connects words, phrases or clauses ("and", "because"). It isn't inflected. */
  coniunctio: 'coniunctio',
} as const;
/** A word class. */
export type WordClass = (typeof WordClass)[keyof typeof WordClass];
/** Checks if a value is a `WordClass`. */
export const isWordClass = (value: unknown): value is WordClass => includes(WordClass, value);
