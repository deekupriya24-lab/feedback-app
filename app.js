document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('feedbackForm');
    const studentNameInput = document.getElementById('studentName');
    const studentEmailInput = document.getElementById('studentEmail');
    const overallRatingInput = document.getElementById('overallRating');
    const overallExperienceInput = document.getElementById('overallExperience');
    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');
    const feedbacksContainer = document.getElementById('feedbacksContainer');
    
    // Rating Elements
    const starRatingContainer = document.getElementById('starRating');
    const starButtons = starRatingContainer.querySelectorAll('.star-btn');
    const ratingValueLabel = document.getElementById('ratingValueLabel');
    
    // Rating level labels
    const ratingLabels = {
        1: 'Poor',
        2: 'Fair',
        3: 'Good',
        4: 'Very Good',
        5: 'Excellent'
    };

    let selectedRating = 0;

    // --- STAR RATING LOGIC ---
    
    // Set visual stars up to active rating
    function highlightStars(ratingValue) {
        starButtons.forEach(btn => {
            const val = parseInt(btn.getAttribute('data-value'), 10);
            const icon = btn.querySelector('i');
            
            if (val <= ratingValue) {
                btn.classList.add('hover');
                icon.classList.remove('fa-regular');
                icon.classList.add('fa-solid');
            } else {
                btn.classList.remove('hover');
                icon.classList.remove('fa-solid');
                icon.classList.add('fa-regular');
            }
        });
    }

    // Reset stars to current selected rating
    function resetStars() {
        starButtons.forEach(btn => {
            const val = parseInt(btn.getAttribute('data-value'), 10);
            const icon = btn.querySelector('i');
            btn.classList.remove('hover');
            
            if (val <= selectedRating) {
                btn.classList.add('active');
                icon.classList.remove('fa-regular');
                icon.classList.add('fa-solid');
            } else {
                btn.classList.remove('active');
                icon.classList.remove('fa-solid');
                icon.classList.add('fa-regular');
            }
        });
        
        ratingValueLabel.textContent = selectedRating > 0 ? ratingLabels[selectedRating] : 'Select rating';
    }

    // Star events
    starButtons.forEach(btn => {
        const value = parseInt(btn.getAttribute('data-value'), 10);
        
        // Hover
        btn.addEventListener('mouseenter', () => {
            highlightStars(value);
            ratingValueLabel.textContent = ratingLabels[value];
        });
        
        // Click
        btn.addEventListener('click', () => {
            selectedRating = value;
            overallRatingInput.value = value;
            clearError('rating');
            resetStars();
        });
    });

    // Reset when mouse leaves container
    starRatingContainer.addEventListener('mouseleave', () => {
        resetStars();
    });

    // --- FORM VALIDATION ---

    function setError(field, messageId) {
        const formGroup = document.getElementById(messageId).closest('.form-group');
        formGroup.classList.add('has-error');
    }

    function clearError(type) {
        let errorId = '';
        if (type === 'name') errorId = 'nameError';
        else if (type === 'email') errorId = 'emailError';
        else if (type === 'rating') errorId = 'ratingError';
        else if (type === 'experience') errorId = 'experienceError';
        
        if (errorId) {
            const errorElement = document.getElementById(errorId);
            if (errorElement) {
                errorElement.closest('.form-group').classList.remove('has-error');
            }
        }
    }

    // Input listeners to clear errors on typing
    studentNameInput.addEventListener('input', () => clearError('name'));
    studentEmailInput.addEventListener('input', () => clearError('email'));
    overallExperienceInput.addEventListener('input', () => clearError('experience'));

    function validateForm() {
        let isValid = true;

        // Validate Name
        if (!studentNameInput.value.trim()) {
            setError('name', 'nameError');
            isValid = false;
        } else {
            clearError('name');
        }

        // Validate Email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!studentEmailInput.value.trim() || !emailPattern.test(studentEmailInput.value.trim())) {
            setError('email', 'emailError');
            isValid = false;
        } else {
            clearError('email');
        }

        // Validate Rating
        if (!overallRatingInput.value) {
            setError('rating', 'ratingError');
            isValid = false;
        } else {
            clearError('rating');
        }

        // Validate Experience
        if (!overallExperienceInput.value.trim()) {
            setError('experience', 'experienceError');
            isValid = false;
        } else {
            clearError('experience');
        }

        return isValid;
    }

    // --- STATUS TOAST DISPLAY ---
    function showStatus(message, type) {
        formStatus.textContent = message;
        formStatus.className = `status-message ${type}`;
        
        // Smooth scroll to top of card so status is visible
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function clearStatus() {
        formStatus.textContent = '';
        formStatus.className = 'status-message hide';
    }

    // --- API OPERATIONS ---

    // Fetch and display feedbacks
    async function loadFeedbacks() {
        try {
            const response = await fetch('/api/feedbacks');
            const result = await response.json();
            
            if (result.success) {
                renderFeedbacks(result.data);
            } else {
                feedbacksContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; color: var(--error)"></i>
                        <p>Failed to load feedbacks.</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error fetching feedbacks:', error);
            feedbacksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; color: var(--error)"></i>
                    <p>Connection error. Could not fetch feedbacks.</p>
                </div>
            `;
        }
    }

    // Render list of feedbacks
    function renderFeedbacks(feedbacks) {
        if (!feedbacks || feedbacks.length === 0) {
            feedbacksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-comment-dots" style="font-size: 2rem;"></i>
                    <p>No feedback received yet. Be the first to write one!</p>
                </div>
            `;
            return;
        }

        feedbacksContainer.innerHTML = feedbacks.map(item => {
            // Build rating stars
            let starsHTML = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= item.rating) {
                    starsHTML += '<i class="fa-solid fa-star"></i>';
                } else {
                    starsHTML += '<i class="fa-regular fa-star"></i>';
                }
            }

            // Format date nicely
            const date = new Date(item.createdAt);
            const formattedDate = date.toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            return `
                <div class="feedback-item">
                    <div class="feedback-item-header">
                        <div class="student-info">
                            <span class="name">${escapeHTML(item.name)}</span>
                            <span class="email">${escapeHTML(item.email)}</span>
                        </div>
                        <div class="item-rating" title="${item.rating} Stars">
                            ${starsHTML}
                        </div>
                    </div>
                    <p class="feedback-experience">${escapeHTML(item.experience)}</p>
                    <span class="feedback-date">${formattedDate}</span>
                </div>
            `;
        }).join('');
    }

    // Helper to escape HTML tags and prevent XSS injection
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Form Submit Event Handler
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearStatus();

        if (!validateForm()) {
            return;
        }

        // Set Loading State
        submitBtn.classList.add('loading');
        const originalBtnText = submitBtn.querySelector('span').textContent;
        submitBtn.querySelector('span').textContent = 'Submitting...';
        submitBtn.disabled = true;

        const formData = {
            name: studentNameInput.value,
            email: studentEmailInput.value,
            rating: overallRatingInput.value,
            experience: overallExperienceInput.value
        };

        try {
            const response = await fetch('/api/submit-feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                showStatus(result.message || 'Thank you! Your feedback has been submitted.', 'success');
                form.reset();
                selectedRating = 0;
                overallRatingInput.value = '';
                resetStars();
                loadFeedbacks(); // Reload recent submissions
            } else {
                showStatus(result.error || 'Something went wrong. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error submitting feedback form:', error);
            showStatus('Network error. Please make sure the backend server is running.', 'error');
        } finally {
            // Restore Submit Button State
            submitBtn.classList.remove('loading');
            submitBtn.querySelector('span').textContent = originalBtnText;
            submitBtn.disabled = false;
        }
    });

    // Initial feedbacks fetch
    loadFeedbacks();
});
