import { Genderer } from './genderer.ts';

/**
 * Provides gender-inclusive phrase generation logic specific to the English language.
 *
 * Currently, this class inherits the base `Genderer` implementation without overrides.
 * This reflects the fact that English generally does not have grammatical gender agreement
 * on nouns and determiners in the same way that languages like German do, so complex
 * merging logic (like using ':' or '/') is typically not required.
 *
 * The base `gender` method returns `undefined`, indicating that no specific gender-inclusive
 * transformation is applied by default for English.
 *
 * @extends Genderer
 */
export class EnglishGenderer extends Genderer {};
