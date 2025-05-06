/**
 * Typeguard for Genus.
 *
 * @param obj - input that needs to be checked
 * @returns true if input is a Genus
 */
 export const isGenus = (obj: unknown): obj is Genus =>
  obj != null && typeof obj === 'string' && Object.values(Genus).includes(obj as Genus);

/**
* In linguistics, grammatical gender system is a specific form of noun class system in which the division of noun classes forms an agreement system with another aspect of the language, such as adjectives, articles, pronouns, or verbs.
*/
export enum Genus {
 /**
  * Here a masculine–feminine–neuter system previously existed, but the distinction between masculine and feminine genders has been lost in nouns (they have merged into what is called common gender), though not in pronouns that can operate under natural gender.
  */
 communis = 'COMMUNIS',

 /**
  * Nouns that denote specifically female persons (or animals) are normally of feminine gender; and nouns that denote something that does not have any sex, or do not specify the sex of their referent, have come to belong to one or other of the genders, in a way that may appear arbitrary.
  */
 femininum = 'FEMININUM',

 /**
  * Nouns that denote specifically male persons (or animals) are normally of masculine gender; and nouns that denote something that does not have any sex, or do not specify the sex of their referent, have come to belong to one or other of the genders, in a way that may appear arbitrary.
  */
 masculinum = 'MASCULINUM',

 /**
  * There are also certain exceptional nouns whose gender does not follow the denoted sex, such as the German Mädchen, meaning "girl", which is neuter.
  */
 neutrum = 'NEUTRUM',

 /**
  * Here nouns that denote animate things (humans and animals) generally belong to one gender, and those that denote inanimate things to another (although there may be some deviation from that principle).
  */
 animatus = 'ANIMATUS',

 /**
  * Nouns that denote inanimate things to another (although there may be some deviation from that principle).
  */
 inanimatus = 'INANIMATUS',
}


/**
* Typeguard for Numerus.
*
* @param obj - input that needs to be checked
* @returns true if input is a Numerus
*/
export const isNumerus = (obj: unknown): obj is Numerus =>
 obj != null && typeof obj === 'string' && Object.values(Numerus).includes(obj as Numerus);

/**
* In linguistics, grammatical number is a grammatical category of nouns, pronouns, adjectives and verb agreement that expresses count distinctions (such as "one", "two" or "three or more").
*/
export enum Numerus {
 /**
  * In most languages with grammatical number, nouns, and sometimes other parts of speech, have two forms, the singular, for one instance of a concept, and the plural, for more than one instance.
  */
 singular = 'SINGULAR',

 /**
  * Some languages differentiate between an unmarked form, the collective, which is indifferent in respect to number, and a marked form for single entities, called the singulative in this context.
  */
 singulative = 'SINGULATIVE',

 /**
  * The distinction between a "singular" number (one) and a "plural" number (more than one) found in English is not the only possible classification. Another one is "singular" (one), "dual" (two) and "plural" (more than two).
  */
 dual = 'DUAL',

 /**
  * The trial number is a grammatical number referring to 'three items', in contrast to 'singular' (one item), 'dual' (two items), and 'plural' (four or more items).
  */
 trial = 'TRIAL',

 /**
  * The plural of a noun typically denotes a quantity greater than the default quantity represented by that noun.
  */
 plural = 'PLURAL',

 /**
  * Distributive plural number is for many instances viewed as independent individuals.
  */
 distributivePlural = 'DISTRIBUTIVE_PLURAL',

 /**
  * Paucal number, for a few (as opposed to many) instances of the referent.
  */
 paucal = 'PAUCAL',

 /**
  * Superplural is a grammatical number referring to "a lot of items", "heaps of items". Such massive plural is in contrast to normal "plural".
  */
 superplural = 'SUPERPLURAL',
};


/**
* Typeguard for Casus.
*
* @param obj - input that needs to be checked
* @returns true if input is a Casus
*/
export const isCasus = (obj: unknown): obj is Casus =>
 obj != null && typeof obj === 'string' && Object.values(Casus).includes(obj as Casus);

/**
* Case is a linguistics term regarding a manner of categorizing nouns, pronouns, adjectives, participles, and numerals according to their traditionally corresponding syntactical functions within a given phrase, clause, or sentence.
*/
export enum Casus {
 /**
  * Subject of a finite verb
  */
 nominativ = 'NOMINATIV',

 /**
  * Possessor of another noun
  */
 genitiv = 'GENITIV',

 /**
  * Indirect object of a verb
  */
 dativ = 'DATIV',

 /**
  * Direct object of a transitive verb
  */
 accusativ = 'ACCUSATIV',

 /**
  * Addressee
  */
 vocativ = 'VOCATIV',

 /**
  * Movement away from
  */
 ablativ = 'ABLATIV',

 /**
  * Location, either physical or temporal
  */
 locativ = 'LOCATIV',

 /**
  * A means or tool used or companion present in/while performing an action
  */
 instrumental = 'INSTRUMENTAL',
}
