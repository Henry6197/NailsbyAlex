// Tab switching functionality
function switchTab(tabName) {
    // Remove active class from all tabs and links
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Add active class to selected tab and link
    document.getElementById(tabName).classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update URL hash
    window.location.hash = tabName;
}

// Initialize tab navigation
document.addEventListener('DOMContentLoaded', function() {
    // Handle navigation clicks
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tabName = this.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // Handle initial hash or default to home
    const hash = window.location.hash.substring(1);
    if (hash && document.getElementById(hash)) {
        switchTab(hash);
    } else {
        switchTab('home');
    }

    // Handle form submission
    const bookingForm = document.getElementById('bookingForm');
    const formMessage = document.getElementById('formMessage');

    bookingForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Get form data
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            service: document.getElementById('service').value,
            date1: document.getElementById('date1').value,
            date2: document.getElementById('date2').value,
            message: document.getElementById('message').value
        };

        // Disable submit button
        const submitButton = bookingForm.querySelector('.submit-button');
        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';

        try {
            // Send booking request to backend
            const response = await fetch('/api/book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                formMessage.className = 'form-message success';
                formMessage.textContent = '✓ Booking request sent successfully! You will receive a confirmation email soon.';
                bookingForm.reset();
            } else {
                throw new Error(result.error || 'Failed to send booking request');
            }
        } catch (error) {
            formMessage.className = 'form-message error';
            formMessage.textContent = '✗ ' + error.message + '. Please try again or contact us directly.';
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Request Appointment';
        }
    });
});
