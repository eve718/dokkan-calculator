/**
 * /report/ page controller — plain DOM, no app dependencies, no inline handlers.
 *
 * Prefills the Netlify Form from the query string
 * (`/report/?page=<path>&boss=<name>`) or, when the query is missing, from the
 * referring page path, and builds a prefilled GitHub issue link as a fallback.
 */
(function () {
    'use strict';

    function safeParam(name) {
        try {
            return (new URLSearchParams(window.location.search).get(name) || '')
                .replace(/[\r\n\t]+/g, ' ')
                .trim()
                .slice(0, 200);
        } catch (error) {
            return '';
        }
    }

    function prefill() {
        var pageInput = document.getElementById('report-page');
        var bossInput = document.getElementById('report-boss');
        if (!pageInput && !bossInput) return;

        var page = safeParam('page');
        var boss = safeParam('boss');

        if (!page && document.referrer) {
            try { page = new URL(document.referrer).pathname || ''; } catch (error) { page = ''; }
        }

        if (pageInput && page && !pageInput.value) pageInput.value = page;
        if (bossInput && boss && !bossInput.value) bossInput.value = boss;

        var github = document.getElementById('report-github');
        if (github && (page || boss)) {
            var title = '[Data] ' + (boss || page);
            var body = 'Page: ' + page + '\nBoss/Enemy: ' + boss + '\n\nWhat is wrong:\n';
            github.href = 'https://github.com/eve718/dokkan-calculator/issues/new?template=report-data.yml'
                + '&title=' + encodeURIComponent(title)
                + '&body=' + encodeURIComponent(body);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', prefill);
    } else {
        prefill();
    }
})();
