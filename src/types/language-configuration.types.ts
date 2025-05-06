/**
 * Defines the structure for language-specific configuration, particularly for
 * text analysis systems like Elasticsearch.
 */
export interface LanguageConfiguration {
  /**
   * The standard code representing the language (e.g., 'en', 'de').
   */
  code: string;
  /**
   * The human-readable name of the language (e.g., 'English', 'Deutsch').
   */
  name: string;
  /**
   * The name of the Elasticsearch analyzer to use for this language.
   * Can be a built-in analyzer or a custom one defined in `analyzerSettings`.
   */
  analyzer?: string;
  /**
   * Configuration settings for a custom Elasticsearch analyzer.
   */
  analyzerSettings?: {
    /**
     * The type of the custom analyzer (usually 'custom').
     */
    type?: string;
    /**
     * The name of the tokenizer to use (e.g., 'standard').
     */
    tokenizer: string;
    /**
     * An ordered list of token filter names to apply after tokenization.
     * These filters correspond to keys in `customTokenFilter` or built-in filters.
     */
    filter: string[];
  };
  /**
   * Definitions for custom token filters used in the `analyzerSettings.filter` array.
   * Each key is the filter name, and the value defines its type and parameters.
   */
  customTokenFilter?: {
    [key: string]: {
      /**
       * The type of the token filter (e.g., 'stop', 'stemmer', 'asciifolding').
       */
      type: string;
      /**
       * Specifies stopwords for 'stop' filters (e.g., '_english_', '_german_').
       */
      stopwords?: string;
      /**
       * Specifies the language for 'stemmer' filters (e.g., 'english', 'light_german').
       */
      language?: string;
      /**
       * For 'asciifolding' filters, indicates whether to keep the original token alongside the folded one.
       */
      preserve_original?: boolean;
    };
  };
}
