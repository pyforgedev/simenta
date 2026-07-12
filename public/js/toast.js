function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[char];
    });
}

var TOAST_ICONS = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    info: 'fa-circle-info',
    warning: 'fa-triangle-exclamation'
};

function showToast(text, type) {
    if (typeof Toastify === 'undefined') return;

    type = type || 'info';
    var icon = TOAST_ICONS[type] || TOAST_ICONS.info;

    var markup =
        '<div class="toast-inner">' +
            '<span class="toast-icon" aria-hidden="true"><i class="fa-solid ' + icon + '"></i></span>' +
            '<span class="toast-text">' + escapeHtml(text) + '</span>' +
        '</div>';

    Toastify({
        text: markup,
        escapeMarkup: false,
        duration: 4000,
        close: true,
        gravity: 'top',
        position: 'right',
        stopOnFocus: true,
        className: 'toast-' + type,
        onClick: function () {
            this.hideToast();
        }
    }).showToast();
}

function renderToasts() {
    var el = document.getElementById('toast-data');
    if (!el) return;

    try {
        var toasts = JSON.parse(el.textContent);
        toasts.forEach(function (toast) {
            showToast(toast.text, toast.type);
        });
    } catch (err) {
        /* ignore malformed toast data */
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderToasts);
} else {
    renderToasts();
}
