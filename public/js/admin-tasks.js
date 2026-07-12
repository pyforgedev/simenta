(function () {
    var nav = document.querySelector('#daftarTugas');
    if (nav) nav.classList.add('active');

    var triggers = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    if (window.bootstrap && triggers.length) {
        triggers.map(function (trigger) {
            return new bootstrap.Tooltip(trigger);
        });
    }
})();
