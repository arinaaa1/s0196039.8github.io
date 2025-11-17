const openFormBtn = document.getElementById('openFormBtn');
const closeFormBtn = document.getElementById('closeFormBtn');
const formPopup = document.getElementById('formPopup');
const popupOverlay = formPopup.querySelector('.popup-overlay');
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');
const submitBtn = document.getElementById('submitBtn');

const formFields = {
    fullName: document.getElementById('fullName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    organization: document.getElementById('organization'),
    message: document.getElementById('message'),
    agree: document.getElementById('agree')
};

const STORAGE_KEY = 'contactFormData';

function openForm() {
    formPopup.classList.add('active');
    document.body.style.overflow = 'hidden';
    history.pushState({popupOpen: true}, '', '#contact-form');
    restoreFormData();
}

function closeForm() {
    formPopup.classList.remove('active');
    document.body.style.overflow = '';
    if (history.state && history.state.popupOpen) {
        history.back();
    }
}

function saveFormData() {
    const formData = {};
    Object.keys(formFields).forEach(key => {
        if (key === 'agree') {
            formData[key] = formFields[key].checked;
        } else {
            formData[key] = formFields[key].value;
        }
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
}

function restoreFormData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        const formData = JSON.parse(savedData);
        Object.keys(formFields).forEach(key => {
            if (formData[key] !== undefined) {
                if (key === 'agree') {
                    formFields[key].checked = formData[key];
                } else {
                    formFields[key].value = formData[key];
                }
            }
        });
    }
}

function clearFormData() {
    localStorage.removeItem(STORAGE_KEY);
}

function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message ' + type;
    formMessage.style.display = 'block';

    setTimeout(() => {
        formMessage.style.display = 'none';
    }, 5000);
}

async function submitForm(e) {
    e.preventDefault();

    const formData = {
        fullName: formFields.fullName.value.trim(),
        email: formFields.email.value.trim(),
        phone: formFields.phone.value.trim(),
        organization: formFields.organization.value.trim(),
        message: formFields.message.value.trim(),
        agree: formFields.agree.checked
    };

    // Валидация на русском языке
    if (!formData.fullName) {
        showMessage('⚠️ Пожалуйста, введите ФИО', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
        return;
    }

    if (!formData.email) {
        showMessage('⚠️ Пожалуйста, введите Email', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
        return;
    }

    if (!formData.phone) {
        showMessage('⚠️ Пожалуйста, введите номер телефона', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
        return;
    }

    if (!formData.message) {
        showMessage('⚠️ Пожалуйста, введите сообщение', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
        return;
    }

    if (!formData.agree) {
        showMessage('⚠️ Необходимо согласиться с обработкой персональных данных', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';

    try {
        const formPayload = new FormData();
        formPayload.append('fullName', formData.fullName);
        formPayload.append('email', formData.email);
        formPayload.append('phone', formData.phone);
        formPayload.append('organization', formData.organization);
        formPayload.append('message', formData.message);

        const response = await fetch('https://formcarry.com/s/v08DmjE66Kg', {
            method: 'POST',
            body: formPayload
        });

        // Если запрос выполнился без ошибки сети - считаем успешным
        showMessage('✅ Форма успешно отправлена!', 'success');
        contactForm.reset();
        clearFormData();
    } catch (error) {
        showMessage('Ошибка сети. Проверьте подключение к интернету.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
    }
}

openFormBtn.addEventListener('click', openForm);
closeFormBtn.addEventListener('click', closeForm);
popupOverlay.addEventListener('click', closeForm);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && formPopup.classList.contains('active')) {
        closeForm();
    }
});

window.addEventListener('popstate', (e) => {
    if (e.state && e.state.popupOpen) {
        formPopup.classList.add('active');
        document.body.style.overflow = 'hidden';
        restoreFormData();
    } else {
        formPopup.classList.remove('active');
        document.body.style.overflow = '';
    }
});

contactForm.addEventListener('input', saveFormData);

contactForm.addEventListener('submit', submitForm);

if (window.location.hash === '#contact-form') {
    openForm();
}
