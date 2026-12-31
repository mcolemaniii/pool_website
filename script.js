const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
if (toggle && nav) {
    toggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
    });
}

function sendGaEvent(name, params) {
    if (typeof gtag !== 'function') {
        return;
    }
    gtag('event', name, params || {});
}

document.addEventListener('click', function (event) {
    var target = event.target;
    if (target && target.nodeType !== 1) {
        target = target.parentElement;
    }
    if (!target || !target.closest) {
        return;
    }
    var link = target.closest('a[href^="tel:"]');
    if (!link) {
        return;
    }
    sendGaEvent('phone_click', { transport_type: 'beacon' });
});

(function setupQuoteForm() {
    var form = document.querySelector('form.ad-landing-form');
    if (!form) {
        return;
    }

    var submitButton = form.querySelector('button[type="submit"]');
    var honeypot = form.querySelector('input[name="website"]');
    var formBody = form.querySelector('.ad-landing-form-body');
    var successPanel = document.getElementById('quote-form-success');
    var errorPanel = document.getElementById('quote-form-error');
    var submitting = false;
    var leadSent = false;
    var originalButtonText = submitButton ? submitButton.textContent : '';

    function setErrorVisible(visible) {
        if (!errorPanel) {
            return;
        }
        errorPanel.hidden = !visible;
    }

    function showSuccess() {
        if (formBody) {
            formBody.hidden = true;
        }
        setErrorVisible(false);
        if (successPanel) {
            successPanel.hidden = false;
        }
    }

    function showFailure() {
        submitting = false;
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
        setErrorVisible(true);
    }

    function fireLeadOnce() {
        if (leadSent) {
            return;
        }
        leadSent = true;
        sendGaEvent('generate_lead');
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        if (submitting || leadSent) {
            return;
        }

        if (honeypot && honeypot.value.trim() !== '') {
            showSuccess();
            return;
        }

        submitting = true;
        setErrorVisible(false);
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'SENDING...';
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
            showSuccess();
            fireLeadOnce();
        }).catch(function () {
            showFailure();
        });
    });
})();
