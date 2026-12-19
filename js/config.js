/**
 * Global Application Configuration
 * Centralized constants for timings, selectors, and styling
 * This prevents magic numbers scattered throughout the codebase
 * and makes future changes easier to manage
 */

const AppConfig = {
    // ============ ANIMATION TIMINGS ============
    // UI animations (the multi-page app has no page-transition fade)
    inputDebounceDelay: 500,          // ms to wait before validating input
    inputCorrectionDelay: 800,        // ms before auto-correcting invalid input

    // ============ DOM SELECTORS & IDs ============
    // Primary container and content areas
    selectors: {
        content: '#content',
        breadcrumb: '#breadcrumb',
        enemyFormsContainer: '#enemy-forms-container',
        phaseSelect: '#phase-select',
    },

    // CSS class names
    cssClasses: {
        pageContent: 'page-content',
    },

    // ============ MODE TRACKING ============
    // Track current calculator mode for display logic
    currentMode: 'atk',  // Start in ATK mode by default
    setMode: function(mode) {
        this.currentMode = mode;
    },
    getMode: function() {
        return this.currentMode;
    },

    // ============ LIVE PANEL REFERENCES ============
    // Direct element refs so calculator functions work even when the page
    // is being rendered before being attached to the DOM.
    currentDamageResultsSection: null,
    currentCharInputsSection: null,

    // ============ INPUT VALIDATION ============
    // Default constraints for form inputs
    inputValidation: {
        // Token reference: the error color lives in css/theme.css (:root).
        errorBorderColor: 'var(--color-error)',
        normalBorderColor: '',          // Empty string to reset to CSS default
        maxRetries: 5,                  // Number of retries before giving up on DOM element
    },

    // ============ NAMING PATTERNS ============
    // Patterns used for generating DOM element IDs
    // Keep these patterns consistent across all files
    idPatterns: {
        // Generates: "enemy-form-5150" (used by all enemy-form selectors)
        enemy: (enemyId) => `enemy-form-${enemyId}`,
        input: (enemyId, inputId) => `${enemyId}_${inputId}`,
        output: (enemyId, outputId) => `${enemyId}_${outputId}`,
    },

    // ============ DEFAULT VALUES ============
    defaults: {
        emptyInputValue: 0,             // Default value when input is empty
    },

    // ============ LIVE PAGE TIMERS ============
    // Debounced callbacks and validation timers belong to the page that created
    // them. They are cleared on page unload / before re-rendering page content
    // so a pending callback cannot fire on a DOM that no longer exists.
    liveTimers: new Set(),

    /**
     * setTimeout variant registered as a page timer (cleared by clearLiveTimers).
     * @param {Function} fn
     * @param {number} delay
     * @returns {number} timer id
     */
    setLiveTimeout: function(fn, delay) {
        if (typeof fn !== 'function') return 0;
        const config = this;
        const id = setTimeout(() => {
            config.liveTimers.delete(id);
            fn();
        }, delay);
        this.liveTimers.add(id);
        return id;
    },

    /**
     * Cancel one registered page timer.
     * @param {number} id
     */
    clearLiveTimeout: function(id) {
        if (id === null || id === undefined) return;
        this.liveTimers.delete(id);
        clearTimeout(id);
    },

    /**
     * Cancel every registered page timer (called by page bootstrap before rendering).
     */
    clearLiveTimers: function() {
        this.liveTimers.forEach(id => clearTimeout(id));
        this.liveTimers.clear();
    },

    // ============ VALIDATION METHODS ============
    /**
     * Safely retrieve an input element by enemy and input ID
     * @param {string} enemyId
     * @param {string} inputId
     * @returns {HTMLElement|null}
     */
    getInputElement: function(enemyId, inputId) {
        const elementId = this.idPatterns.input(enemyId, inputId);
        return document.getElementById(elementId);
    },

    /**
     * Safely retrieve main content container
     * @returns {HTMLElement|null}
     */
    getContentContainer: function() {
        return document.querySelector(this.selectors.content);
    },

    /**
     * Safely retrieve breadcrumb element
     * @returns {HTMLElement|null}
     */
    getBreadcrumbContainer: function() {
        return document.querySelector(this.selectors.breadcrumb);
    },

    /**
     * Check if config values are valid (debugging helper)
     * @returns {boolean}
     */
    validate: function() {
        const errors = [];

        if (this.inputDebounceDelay <= 0) {
            errors.push('inputDebounceDelay must be positive');
        }

        if (errors.length > 0) {
            console.warn('AppConfig validation errors:', errors);
            return false;
        }
        return true;
    }
};

// Validate config on load
AppConfig.validate();
