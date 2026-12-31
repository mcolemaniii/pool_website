const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
if (toggle && nav) {
    toggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
    });
}

function sendAnalyticsEvent(name, params) {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
        return;
    }
    window.dataLayer.push(['event', name, params || {}]);
}

document.addEventListener('click', function (event) {
    const link = event.target.closest && event.target.closest('a[href^="tel:"]');
    if (!link) {
        return;
    }
    sendAnalyticsEvent('phone_click', { transport_type: 'beacon' });
});

(function setupQuoteForm() {
    const form = document.querySelector('form.ad-landing-form');
    if (!form) {
        return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const errorBox = document.getElementById('quoteFormError');
    const successBox = document.getElementById('quoteFormSuccess');
    const honeypot = form.querySelector('input[name="website"]');
    let submitting = false;
    let submitted = false;
    let leadTracked = false;

    function showError() {
        if (errorBox) {
            errorBox.hidden = false;
        }
    }

    function hideError() {
        if (errorBox) {
            errorBox.hidden = true;
        }
    }

    function showSuccess() {
        form.hidden = true;
        if (successBox) {
            successBox.hidden = false;
        }
    }

    function trackLeadOnce() {
        if (leadTracked) {
            return;
        }
        leadTracked = true;
        sendAnalyticsEvent('generate_lead');
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        if (submitting || submitted) {
            return;
        }

        hideError();

        if (honeypot && honeypot.value.trim() !== '') {
            submitted = true;
            showSuccess();
            return;
        }

        submitting = true;
        if (submitButton) {
            submitButton.disabled = true;
        }

        fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: {
                Accept: 'application/json'
            }
        }).then(function (response) {
            if (!response.ok) {
                throw new Error('Form submission failed');
            }
            return response.json().catch(function () {
                return {};
            });
        }).then(function (data) {
            if (data && data.ok === false) {
                throw new Error('Form submission failed');
            }
            submitted = true;
            showSuccess();
            trackLeadOnce();
        }).catch(function () {
            submitting = false;
            if (submitButton) {
                submitButton.disabled = false;
            }
            showError();
        });
    });
})();
