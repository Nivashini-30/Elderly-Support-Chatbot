document.addEventListener('DOMContentLoaded', () => {
    const checklistForm = document.getElementById('checklist-form');
    const reminderForm = document.getElementById('reminder-form');
    const savedChecklistDiv = document.getElementById('saved-checklist');
    const savedRemindersDiv = document.getElementById('saved-reminders');

    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('check-date').value = today;
    document.getElementById('rem-date').value = today;

    loadChecklist();
    loadReminders();

    checklistForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const desc = document.getElementById('check-desc').value;
        const date = document.getElementById('check-date').value;
        const time = document.getElementById('check-time').value;
        const checklistType = document.getElementById('check-type').value;
        const repeat = document.getElementById('check-repeat').value;

        const item = { 
            desc, 
            date, 
            time, 
            type: 'checklist',
            checklistType,
            repeat,
            createdAt: new Date().toISOString()
        };
        
        saveItem('elderBuddyChecklist', item);
        checklistForm.reset();
        loadChecklist();
    });

    reminderForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const desc = document.getElementById('rem-desc').value;
        const date = document.getElementById('rem-date').value;
        const time = document.getElementById('rem-time').value;
        const repeat = document.getElementById('rem-repeat').value;

        const item = { desc, date, time, repeat, type: 'reminder' };
        saveItem('elderBuddyReminders', item);

        // Trigger Email Notification
        await triggerEmailNotification(item);

        reminderForm.reset();
        loadReminders();
    });

    function saveItem(key, item) {
        let items = JSON.parse(localStorage.getItem(key)) || [];
        // Add a unique ID to each item for easier management
        item.id = Date.now().toString();
        items.push(item);
        localStorage.setItem(key, JSON.stringify(items));
        return item.id;
    }

    function getDayName(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'long' });
    }

    function getYear(dateStr) {
        const date = new Date(dateStr);
        return date.getFullYear();
    }

    function loadChecklist() {
        savedChecklistDiv.innerHTML = '';
        let items = JSON.parse(localStorage.getItem('elderBuddyChecklist')) || [];

        // Sort items by date and time
        items.sort((a, b) => {
            const dateA = new Date(`${a.date}T${a.time}`);
            const dateB = new Date(`${b.date}T${b.time}`);
            return dateA - dateB;
        });

        if (items.length === 0) {
            savedChecklistDiv.innerHTML = '<p>No checklist items yet. Add one above!</p>';
            return;
        }

        // Group by date
        const groupedByDate = items.reduce((acc, item) => {
            const dateKey = item.date;
            if (!acc[dateKey]) {
                acc[dateKey] = [];
            }
            acc[dateKey].push(item);
            return acc;
        }, {});

        // Create sections for each date
        for (const [date, dateItems] of Object.entries(groupedByDate)) {
            const dateSection = document.createElement('div');
            dateSection.className = 'date-section';
            dateSection.style.marginBottom = '20px';
            
            const dateHeader = document.createElement('h4');
            dateHeader.textContent = `${date} (${getDayName(date)})`;
            dateHeader.style.margin = '10px 0';
            dateHeader.style.paddingBottom = '5px';
            dateHeader.style.borderBottom = '1px solid #eee';
            dateSection.appendChild(dateHeader);

            const list = document.createElement('ul');
            list.style.listStyle = 'none';
            list.style.padding = '0';
            list.style.margin = '0';

            // Group by checklist type (morning/night)
            const groupedByType = dateItems.reduce((acc, item) => {
                const type = item.checklistType || 'other';
                if (!acc[type]) acc[type] = [];
                acc[type].push(item);
                return acc;
            }, {});

            // Add items grouped by type
            for (const [type, typeItems] of Object.entries(groupedByType)) {
                if (type !== 'other') {
                    const typeHeader = document.createElement('div');
                    typeHeader.textContent = type === 'morning' ? '🌅 Morning' : '🌙 Night';
                    typeHeader.style.fontWeight = 'bold';
                    typeHeader.style.margin = '10px 0 5px 0';
                    list.appendChild(typeHeader);
                }

                typeItems.forEach((item, index) => {
                    const li = document.createElement('li');
                    li.className = 'card';
                    li.style.padding = '12px';
                    li.style.marginBottom = '8px';
                    li.style.borderLeft = `4px solid ${type === 'morning' ? '#4CAF50' : '#2196F3'}`;
                    li.style.position = 'relative';
                    
                    li.innerHTML = `
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <div>
                                <strong>${item.desc}</strong>
                                <div style="font-size: 0.9em; color: #666; margin-top: 4px;">
                                    ⏰ ${item.time} 
                                    ${item.repeat && item.repeat !== 'None' ? `• 🔄 ${item.repeat}` : ''}
                                </div>
                            </div>
                            <button onclick="event.stopPropagation(); deleteItem('elderBuddyChecklist', ${items.findIndex(i => i.createdAt === item.createdAt)})" 
                                    style="color: #f44336; border: none; background: none; cursor: pointer; font-size: 1.1em; padding: 0 5px;">
                                ✕
                            </button>
                        </div>
                    `;
                    list.appendChild(li);
                });
            }

            dateSection.appendChild(list);
            savedChecklistDiv.appendChild(dateSection);
        }
    }

    function loadReminders() {
        savedRemindersDiv.innerHTML = '';
        const items = JSON.parse(localStorage.getItem('elderBuddyReminders')) || [];

        if (items.length === 0) return;

        const list = document.createElement('ul');
        list.style.listStyle = 'none';
        list.style.padding = '0';

        items.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'card';
            li.style.padding = '10px';
            li.style.marginBottom = '10px';
            li.innerHTML = `
                <strong>${item.desc}</strong><br>
                📅 ${item.date} (${getDayName(item.date)}, ${getYear(item.date)})<br>
                ⏰ ${item.time}<br>
                🔄 ${item.repeat}
                <button onclick="deleteItem('elderBuddyReminders', ${index})" style="float: right; color: red; border: none; background: none; cursor: pointer;">🗑️</button>
            `;
            list.appendChild(li);
        });
        savedRemindersDiv.appendChild(list);
    }

    window.deleteItem = function (key, index) {
        let items = JSON.parse(localStorage.getItem(key)) || [];
        items.splice(index, 1);
        localStorage.setItem(key, JSON.stringify(items));
        if (key === 'elderBuddyChecklist') loadChecklist();
        else loadReminders();
    };

    async function triggerEmailNotification(reminder) {
        const contacts = JSON.parse(localStorage.getItem('elderBuddyContacts')) || [];
        const emails = contacts.map(c => c.email).filter(e => e);

        if (emails.length === 0) {
            console.log('No emergency contacts with email found.');
            return;
        }

        const subject = `New Reminder for Elder Buddy User`;
        const html = `
            <h1>New Reminder Set</h1>
            <p><strong>Task:</strong> ${reminder.desc}</p>
            <p><strong>Date:</strong> ${reminder.date}</p>
            <p><strong>Time:</strong> ${reminder.time}</p>
            <p>This is an automated message from Elder Buddy.</p>
        `;

        // Send to all contacts (sequentially for now)
        for (const email of emails) {
            console.log(`Sending email to ${email}...`);
            const result = await sendEmailNotification(email, subject, html);
            console.log('Email result:', result);
        }

        alert('Reminder saved and email notifications sent to family members!');
    }
});
