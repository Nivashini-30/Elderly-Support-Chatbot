document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('emergency-contact-form');
    const savedContactsDiv = document.getElementById('saved-contacts');

    loadContacts();

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('contact-name').value;
            const rel = document.getElementById('contact-relation').value;  // Updated ID
            const phone = document.getElementById('contact-phone').value;
            const email = document.getElementById('contact-email').value;

            const contact = { name, rel, phone, email };
            saveContact(contact);
            contactForm.reset();
            loadContacts();
        });
    }

    function saveContact(contact) {
        let contacts = JSON.parse(localStorage.getItem('elderBuddyContacts')) || [];
        if (contacts.length >= 5) {
            alert('You can only save up to 5 emergency contacts.');
            return;
        }
        contacts.push(contact);
        localStorage.setItem('elderBuddyContacts', JSON.stringify(contacts));
    }

    function loadContacts() {
        savedContactsDiv.innerHTML = '';
        const contacts = JSON.parse(localStorage.getItem('elderBuddyContacts')) || [];

        if (contacts.length === 0) return;

        const list = document.createElement('ul');
        list.style.listStyle = 'none';
        list.style.padding = '0';

        contacts.forEach((contact, index) => {
            const item = document.createElement('li');
            item.style.backgroundColor = 'rgba(255,255,255,0.5)';
            item.style.padding = '10px';
            item.style.marginBottom = '10px';
            item.style.borderRadius = '10px';
            item.innerHTML = `
                <strong>${contact.name}</strong> (${contact.rel})<br>
                📞 ${contact.phone}<br>
                ✉️ ${contact.email}
                <button onclick="deleteContact(${index})" style="float: right; color: red; border: none; background: none; cursor: pointer;">🗑️</button>
            `;
            list.appendChild(item);
        });

        savedContactsDiv.appendChild(list);
    }

    window.deleteContact = function (index) {
        let contacts = JSON.parse(localStorage.getItem('elderBuddyContacts')) || [];
        contacts.splice(index, 1);
        localStorage.setItem('elderBuddyContacts', JSON.stringify(contacts));
        loadContacts();
    };
});
