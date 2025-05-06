/**
 * Nonfinite verbs forms are inflected for neither number nor person, and they cannot perform action as the root of an independent clause.
 */
export enum Nonfinity {
  /**
   * Infinitive is a linguistics term for certain verb forms existing in many languages, most often used as non-finite verbs.
   */
  infinitiv,

  /**
   * In linguistics, a participle is a nonfinite verb form that has some of the characteristics and functions of both verbs and adjectives.
   */
  particip,

  /**
   * A gerund is any of various nonfinite verb forms in various languages; most often, but not exclusively, one that functions as a noun.
   */
  gerundus,

  /**
   * An auxiliary verb is a verb that adds functional or grammatical meaning to the clause in which it occurs, so as to express tense, aspect, modality, voice, emphasis, etc.
   */
  auxiliar,
}

/**
 * In grammar, the voice of a verb describes the relationship between the action that the verb expresses and the participants identified by its arguments.
 */
export enum Voice {
  /**
   * In the active voice, the subject of the sentence performs the action or causes the happening denoted by the verb.
   * The active voice is the most commonly used in many languages and represents the "normal" case.
   */
  active = 'ACTIVE',

  /**
   * The passive voice is employed in a clause whose subject expresses the theme or patient of the verb.
   */
  passive = 'PASSIVE',

  /**
   * The antipassive voice deletes or demotes the object of transitive verbs, and promotes the actor to an intransitive subject.
   */
  antipassive = 'ANTIPASSIVE',

  /**
   * Some languages have a middle voice, which is a set of inflections or constructions which is to some extent different from both the active and passive voices.
   */
  middle = 'MIDDLE',
};

/**
 * Grammatical mood allows speakers to express their attitude toward what they are saying (for example, a statement of fact, of desire, of command, etc.).
 */
 export enum Modus {
  /**
   * The indicative mood is for statements of actuality or strong probability, and in addition acts as a default mood for all instances which do not require use of a specific mood.
   */
  indicativ = 'INDICATIV',

  /**
   * The energetic mood espresses a kategorical or strong statement.
   */
  energikus = 'ENERGIKUS',

  /**
   * Event is surprising or amazing (literally or in irony or sarcasm).
   */
  admirativ = 'ADMIRATIV',

  /**
   * The subjunctive is a grammatical mood, a feature of the utterance that indicates the speaker's attitude towards it.
   */
  coniunctivus = 'CONIUNCTIVUS',

  /**
   * The conditional mood is a grammatical mood used in conditional sentences to express a proposition whose validity is dependent on some condition, possibly counterfactual.
   */
  konditionalis = 'KONDITIONALIS',

  /**
   * The optative mood is a grammatical mood that indicates a wish or hope regarding a given action.
   */
  optativ = 'OPTATIV',

  /**
   * Whereas the optative expresses hopes, the desiderative mood expresses wishes and desires.
   */
  desiderativ = 'DESIDERATIV',

  /**
   * The hortative or hortatory mood is used to express plea, insistence, imploring, self-encouragement, wish, desire, intent, command, purpose or consequence.
   */
  hortativ = 'HORTATIV',

  /**
   * The imperative mood is a grammatical mood that forms a command or request.
   */
  imperative = 'IMPERATIVE',

  /**
   * The jussive, similarly to the imperative, expresses orders, commands, exhortations, but particularly to a third person not present.
   */
  jussiv = 'JUSSIV',

  /**
   * Debitive mood is a grammatical mood used to express obligation or duty.
   */
  nezessitativ = 'NEZESSITATIV',

  /**
   * Hypothetical mood is an epistemic grammatical mood found in some languages which indicates that while a statement is not actually true, it could easily have been.
   */
  hypothetical = 'HYPOTHETICAL',

  /**
   * The potential mood is a mood of probability indicating that, in the opinion of the speaker, the action or occurrence is considered likely.
   */
  potentialis = 'POTENTIALIS',

  /**
   * The presumptive mood is used to express presupposition or hypothesis, regardless of the fact denoted by the verb, as well as other more or less similar attitudes: doubt, curiosity, concern, condition, indifference, inevitability.
   */
  presumptiv = 'PRESUMPTIV',

  /**
   * The dubitative mood expresses the speaker's doubt or uncertainty about the event denoted by the verb.
   */
  dubitativ = 'DUBITATIV',

  /**
   * The inferential mood is used to report a nonwitnessed event without confirming it, but the same forms also function as admiratives.
   */
  relativus = 'RELATIVUS',

  /**
   * An interrogative clause is a clause whose form is typically associated with question-like meanings.
   */
  interrogativ = 'INTERROGATIV',
};

/**
 * In grammar, tense is a category that expresses time reference.
 */
export enum Tempus {
  /**
   * The plusquamperfect is a type of verb form relating to an action that occurred prior to an aforementioned time in the past.
   */
  plusquamperfect = 'PLUSQUAMPERFECT',

  /**
   * The perfect tense or aspect is a verb form that indicates that an action or circumstance occurred earlier than the time under consideration, often focusing attention on the resulting state rather than on the occurrence itself.
   */
  past = 'PAST',

  /**
   * The present tense is used for actions which are happening now.
   */
  present = 'PRESENT',

  /**
   * Future tense is a verb form that generally marks the event described by the verb as not having happened yet, but expected to happen in the future.
   */
  future = 'FUTURE',
};

/**
 * In linguistics, aspect is a grammatical category that expresses how an action, event, or state, denoted by a verb, extends over time.
 */
export enum Aspect {
  /**
   * The perfective aspect looks at an event as a complete action.
   */
  perfect = 'PERFECT',

  /**
   * The imperfective aspect views an event as the process of unfolding or a repeated or habitual event.
   */
  imperfect = 'IMPERFECT',

  /**
   * Situation is described as ongoing but not evolving as well as general truths or aphorisms.
   */
  stative ='STATIVE',

  /**
   * The progressive aspect expresses the dynamic quality of actions that are in progress while the continuous aspect expresses the state of the subject that is continuing the action.
   */
  progressive ='PROGRESSIVE',
};

/**
 * The grammatical person is the distinction between the speaker (first person), the addressee (second person), and others (third person).
 */
export enum Person {
  /**
   * Refers to the speaker.
   */
  first = 'FIRST',

  /**
   * Refers to the addressee.
   */
  second = 'SECOND',

  /**
   * Refers to others.
   */
  third = 'THIRD',
};
