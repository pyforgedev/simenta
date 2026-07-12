(function () {
    var titleUbah = document.querySelector('#titleUbah');
    var titlePass = document.querySelector('#titlePass');
    var title = document.querySelector('#title');
    var ubahProfile = document.querySelector('#ubahProfile');
    var passField = document.querySelector('#passField');
    var saveBtn = document.querySelector('#saveBtn');
    var ubahPass = document.querySelector('#ubahPassword');
    var profileField = document.querySelectorAll('#formProfile input');
    var formProfile = document.querySelector('#formProfile');
    var formPass = document.querySelector('#formPass');

    if (ubahProfile) {
        ubahProfile.addEventListener('click', function () {
            profileField.forEach(function (form) {
                form.disabled = false;
            });

            passField.classList.remove('d-none');
            titleUbah.classList.remove('d-none');
            title.classList.add('d-none');
            saveBtn.classList.remove('d-none');
            ubahPass.classList.add('d-none');
            ubahProfile.classList.add('d-none');
        });
    }

    if (ubahPass) {
        ubahPass.addEventListener('click', function () {
            formProfile.classList.add('d-none');
            formPass.classList.remove('d-none');
            titlePass.classList.remove('d-none');
            title.classList.add('d-none');
            passField.classList.remove('d-none');
            saveBtn.classList.remove('d-none');
            ubahPass.classList.add('d-none');
            ubahProfile.classList.add('d-none');
        });
    }
})();
