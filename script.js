/**
 * ResumeGen - Professional Resume & CV Generator
 * Main JavaScript File
 * 
 * Features:
 * - Live preview updates
 * - Multiple resume templates (Modern, Classic, Minimal)
 * - Dynamic section management
 * - Form validation
 * - localStorage persistence
 * - Dark mode toggle
 * - Print/PDF functionality
 */

// ============================================
// STATE MANAGEMENT
// ============================================

const ResumeState = {
    personal: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: '',
        jobTitle: '',
        profileImage: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    languages: [],
    certifications: [],
    template: 'modern',
    zoom: 100,
    isFirstVisit: true
};

// ============================================
// DOM ELEMENTS
// ============================================

const elements = {
    // Form elements
    form: document.getElementById('resumeForm'),

    // Personal info inputs
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    location: document.getElementById('location'),
    linkedin: document.getElementById('linkedin'),
    github: document.getElementById('github'),
    website: document.getElementById('website'),
    jobTitle: document.getElementById('jobTitle'),
    profileImageInput: document.getElementById('profileImageInput'),
    profileImagePreview: document.getElementById('profileImagePreview'),
    removeProfileImage: document.getElementById('removeProfileImage'),

    // Summary
    summary: document.getElementById('summary'),
    summaryCount: document.getElementById('summaryCount'),

    // Dynamic lists
    experienceList: document.getElementById('experienceList'),
    educationList: document.getElementById('educationList'),
    skillsList: document.getElementById('skillsList'),
    languagesList: document.getElementById('languagesList'),
    certificationsList: document.getElementById('certificationsList'),

    // Add buttons
    addExperience: document.getElementById('addExperience'),
    addEducation: document.getElementById('addEducation'),
    addSkill: document.getElementById('addSkill'),
    addLanguage: document.getElementById('addLanguage'),
    addCertification: document.getElementById('addCertification'),

    // Skill/Language input
    skillInput: document.getElementById('skillInput'),

    // Sections
    hero: document.getElementById('hero'),
    features: document.getElementById('features'),
    builder: document.getElementById('builder'),
    builderHeader: document.getElementById('builderHeader'),
    navbar: document.querySelector('.navbar'),

    // Buttons
    startBuildingBtn: document.getElementById('startBuildingBtn'),
    loadSampleBtn: document.getElementById('loadSampleBtn'),

    // Preview
    resumePreview: document.getElementById('resumePreview'),
    templateSelect: document.getElementById('templateSelect'),

    // Controls
    darkModeToggle: document.getElementById('darkModeToggle'),
    resetBtn: document.getElementById('resetBtn'),
    printBtn: document.getElementById('printBtn'),
    importBtn: document.getElementById('importBtn'),
    exportBtn: document.getElementById('exportBtn'),
    importInput: document.getElementById('importInput'),
    zoomIn: document.getElementById('zoomIn'),
    zoomOut: document.getElementById('zoomOut'),
    zoomLevel: document.getElementById('zoomLevel'),
    accentColor: document.getElementById('accentColor'),

    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage')
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadFromLocalStorage();
    setupEventListeners();
    setupSectionToggles();
    renderAllSections();
    updateProfilePreview(ResumeState.personal.profileImage);
    updatePreview();
    applyTheme();

    // Check if we should show builder or hero
    if (window.location.hash === '#builder') {
        showBuilder();
    } else {
        showHero();
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Actions
    elements.startBuildingBtn.addEventListener('click', showBuilder);
    elements.loadSampleBtn.addEventListener('click', loadSampleData);

    // Navigation links
    document.querySelectorAll('.nav-links a, .hero-btns a, .back-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                if (href === '#builder') {
                    showBuilder();
                } else if (href === '#hero') {
                    showHero();
                } else {
                    document.querySelector(href).scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Personal info inputs
    const personalInputs = [
        elements.firstName, elements.lastName, elements.email,
        elements.phone, elements.location, elements.linkedin,
        elements.github, elements.website, elements.jobTitle
    ];

    personalInputs.forEach(input => {
        input.addEventListener('input', handlePersonalInput);
        input.addEventListener('blur', () => validateField(input));
    });

    // Summary
    elements.summary.addEventListener('input', handleSummaryInput);

    // Add buttons
    elements.addExperience.addEventListener('click', () => addExperienceItem());
    elements.addEducation.addEventListener('click', () => addEducationItem());
    elements.addSkill.addEventListener('click', addSkill);
    elements.addLanguage.addEventListener('click', () => addLanguageItem());
    elements.addCertification.addEventListener('click', () => addCertificationItem());

    // Skill input enter key
    elements.skillInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSkill();
        }
    });

    // Template selector
    elements.templateSelect.addEventListener('change', handleTemplateChange);

    // Controls
    elements.darkModeToggle.addEventListener('click', toggleDarkMode);
    elements.resetBtn.addEventListener('click', resetForm);
    elements.printBtn.addEventListener('click', printResume);
    elements.exportBtn.addEventListener('click', exportData);
    elements.importBtn.addEventListener('click', () => elements.importInput.click());
    elements.importInput.addEventListener('change', importData);
    elements.zoomIn.addEventListener('click', () => adjustZoom(10));
    elements.zoomOut.addEventListener('click', () => adjustZoom(-10));

    // Profile image listeners
    elements.profileImageInput.addEventListener('change', handleProfileImageUpload);
    elements.removeProfileImage.addEventListener('click', removeProfileImage);

    // Accent color listener
    elements.accentColor.addEventListener('input', (e) => {
        const color = e.target.value;
        document.documentElement.style.setProperty('--primary-color', color);
        // Calculate a darker version for hover or use the same
        document.documentElement.style.setProperty('--primary-gradient', `linear-gradient(135deg, ${color} 0%, ${adjustColor(color, -20)} 100%)`);
        updatePreview();
    });
}

function adjustColor(col, amt) {
    let usePound = false;
    if (col[0] == "#") {
        col = col.slice(1);
        usePound = true;
    }
    let num = parseInt(col, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}

function setupSectionToggles() {
    const sectionHeaders = document.querySelectorAll('.section-header');
    sectionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const section = header.dataset.section;
            const content = document.getElementById(`${section}Content`);
            header.classList.toggle('collapsed');
            content.classList.toggle('collapsed');
        });
    });
}

// ============================================
// PERSONAL INFORMATION HANDLERS
// ============================================

function handlePersonalInput(e) {
    const { name, value } = e.target;
    ResumeState.personal[name] = value;
    updatePreview();
    saveToLocalStorage();
}

function handleProfileImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
        showToast('Image size should be less than 1MB');
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const base64 = event.target.result;
        ResumeState.personal.profileImage = base64;
        updateProfilePreview(base64);
        updatePreview();
        saveToLocalStorage();
    };
    reader.readAsDataURL(file);
}

function updateProfilePreview(base64) {
    if (base64) {
        elements.profileImagePreview.innerHTML = `<img src="${base64}" alt="Profile">`;
        elements.removeProfileImage.classList.remove('hidden');
    } else {
        elements.profileImagePreview.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
            </svg>
        `;
        elements.removeProfileImage.classList.add('hidden');
        elements.profileImageInput.value = '';
    }
}

function removeProfileImage() {
    ResumeState.personal.profileImage = '';
    updateProfilePreview('');
    updatePreview();
    saveToLocalStorage();
}


// ============================================
// SUMMARY HANDLERS
// ============================================

function handleSummaryInput(e) {
    const value = e.target.value;
    ResumeState.summary = value;
    elements.summaryCount.textContent = value.length;
    updatePreview();
    saveToLocalStorage();
}

// ============================================
// EXPERIENCE MANAGEMENT
// ============================================

function addExperienceItem(data = null) {
    const id = Date.now();
    const experience = data || {
        id,
        jobTitle: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
    };

    if (!data) {
        ResumeState.experience.push(experience);
    }

    const itemHTML = createExperienceHTML(experience);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = itemHTML;
    elements.experienceList.appendChild(tempDiv.firstElementChild);

    setupExperienceListeners(id);
    saveToLocalStorage();
}

function createExperienceHTML(exp) {
    return `
        <div class="list-item" data-id="${exp.id}">
            <div class="list-item-header">
                <span class="list-item-title">Experience Entry</span>
                <div class="list-item-actions">
                    <button type="button" class="list-item-btn" onclick="moveItem('experience', ${exp.id}, -1)" title="Move Up">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="18 15 12 9 6 15"></polyline>
                        </svg>
                    </button>
                    <button type="button" class="list-item-btn" onclick="moveItem('experience', ${exp.id}, 1)" title="Move Down">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </button>
                    <button type="button" class="btn-remove" onclick="removeExperience(${exp.id})" title="Remove">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Job Title *</label>
                    <input type="text" class="exp-jobTitle" data-id="${exp.id}" value="${exp.jobTitle}" placeholder="Software Engineer" required>
                </div>
                <div class="form-group">
                    <label>Company *</label>
                    <input type="text" class="exp-company" data-id="${exp.id}" value="${exp.company}" placeholder="Tech Corp" required>
                </div>
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" class="exp-location" data-id="${exp.id}" value="${exp.location}" placeholder="New York, NY">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date *</label>
                    <input type="month" class="exp-startDate" data-id="${exp.id}" value="${exp.startDate}" required>
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="month" class="exp-endDate" data-id="${exp.id}" value="${exp.endDate}" ${exp.current ? 'disabled' : ''}>
                </div>
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" class="exp-current" data-id="${exp.id}" ${exp.current ? 'checked' : ''}>
                    <span>Currently working here</span>
                </label>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="exp-description" data-id="${exp.id}" rows="3" placeholder="Describe your responsibilities and achievements...">${exp.description}</textarea>
            </div>
        </div>
    `;
}

function setupExperienceListeners(id) {
    const item = elements.experienceList.querySelector(`[data-id="${id}"]`);
    if (!item) return;

    const inputs = item.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const field = e.target.classList[0].replace('exp-', '');
            const experience = ResumeState.experience.find(exp => exp.id === id);
            if (experience) {
                if (e.target.type === 'checkbox') {
                    experience[field] = e.target.checked;
                    if (e.target.checked) {
                        item.querySelector('.exp-endDate').disabled = true;
                        item.querySelector('.exp-endDate').value = '';
                        experience.endDate = '';
                    } else {
                        item.querySelector('.exp-endDate').disabled = false;
                    }
                } else {
                    experience[field] = e.target.value;
                }
                updatePreview();
                saveToLocalStorage();
            }
        });
    });
}

function removeExperience(id) {
    ResumeState.experience = ResumeState.experience.filter(exp => exp.id !== id);
    const item = elements.experienceList.querySelector(`[data-id="${id}"]`);
    if (item) {
        item.remove();
    }
    updatePreview();
    saveToLocalStorage();
    showToast('Experience removed');
}

// ============================================
// EDUCATION MANAGEMENT
// ============================================

function addEducationItem(data = null) {
    const id = Date.now();
    const education = data || {
        id,
        school: '',
        degree: '',
        field: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false
    };

    if (!data) {
        ResumeState.education.push(education);
    }

    const itemHTML = createEducationHTML(education);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = itemHTML;
    elements.educationList.appendChild(tempDiv.firstElementChild);

    setupEducationListeners(id);
    saveToLocalStorage();
}

function createEducationHTML(edu) {
    return `
        <div class="list-item" data-id="${edu.id}">
            <div class="list-item-header">
                <span class="list-item-title">Education Entry</span>
                <div class="list-item-actions">
                    <button type="button" class="list-item-btn" onclick="moveItem('education', ${edu.id}, -1)" title="Move Up">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="18 15 12 9 6 15"></polyline>
                        </svg>
                    </button>
                    <button type="button" class="list-item-btn" onclick="moveItem('education', ${edu.id}, 1)" title="Move Down">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </button>
                    <button type="button" class="btn-remove" onclick="removeEducation(${edu.id})" title="Remove">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>School / University *</label>
                <input type="text" class="edu-school" data-id="${edu.id}" value="${edu.school}" placeholder="University Name" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Degree *</label>
                    <input type="text" class="edu-degree" data-id="${edu.id}" value="${edu.degree}" placeholder="Bachelor of Science" required>
                </div>
                <div class="form-group">
                    <label>Field of Study</label>
                    <input type="text" class="edu-field" data-id="${edu.id}" value="${edu.field}" placeholder="Computer Science">
                </div>
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" class="edu-location" data-id="${edu.id}" value="${edu.location}" placeholder="City, State">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date *</label>
                    <input type="month" class="edu-startDate" data-id="${edu.id}" value="${edu.startDate}" required>
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="month" class="edu-endDate" data-id="${edu.id}" value="${edu.endDate}" ${edu.current ? 'disabled' : ''}>
                </div>
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" class="edu-current" data-id="${edu.id}" ${edu.current ? 'checked' : ''}>
                    <span>Currently studying</span>
                </label>
            </div>
        </div>
    `;
}

function setupEducationListeners(id) {
    const item = elements.educationList.querySelector(`[data-id="${id}"]`);
    if (!item) return;

    const inputs = item.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const field = e.target.classList[0].replace('edu-', '');
            const education = ResumeState.education.find(edu => edu.id === id);
            if (education) {
                if (e.target.type === 'checkbox') {
                    education[field] = e.target.checked;
                    if (e.target.checked) {
                        item.querySelector('.edu-endDate').disabled = true;
                        item.querySelector('.edu-endDate').value = '';
                        education.endDate = '';
                    } else {
                        item.querySelector('.edu-endDate').disabled = false;
                    }
                } else {
                    education[field] = e.target.value;
                }
                updatePreview();
                saveToLocalStorage();
            }
        });
    });
}

function removeEducation(id) {
    ResumeState.education = ResumeState.education.filter(edu => edu.id !== id);
    const item = elements.educationList.querySelector(`[data-id="${id}"]`);
    if (item) {
        item.remove();
    }
    updatePreview();
    saveToLocalStorage();
    showToast('Education removed');
}

// ============================================
// SKILLS MANAGEMENT
// ============================================

function addSkill() {
    const value = elements.skillInput.value.trim();
    if (!value) return;

    if (ResumeState.skills.includes(value)) {
        showToast('Skill already exists');
        return;
    }

    ResumeState.skills.push(value);
    elements.skillInput.value = '';
    renderSkills();
    updatePreview();
    saveToLocalStorage();
}

function removeSkill(skill) {
    ResumeState.skills = ResumeState.skills.filter(s => s !== skill);
    renderSkills();
    updatePreview();
    saveToLocalStorage();
}

function renderSkills() {
    if (ResumeState.skills.length === 0) {
        elements.skillsList.innerHTML = '<span class="empty-skills">No skills added yet</span>';
        return;
    }

    elements.skillsList.innerHTML = ResumeState.skills.map(skill => `
        <span class="skill-tag">
            ${skill}
            <button type="button" onclick="removeSkill('${skill}')" title="Remove skill">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </span>
    `).join('');
}

// ============================================
// LANGUAGES MANAGEMENT
// ============================================

function addLanguageItem(data = null) {
    const id = Date.now();
    const language = data || {
        id,
        name: '',
        level: 'Native'
    };

    if (!data) {
        ResumeState.languages.push(language);
    }

    const itemHTML = createLanguageHTML(language);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = itemHTML;
    elements.languagesList.appendChild(tempDiv.firstElementChild);

    setupLanguageListeners(id);
    saveToLocalStorage();
}

function createLanguageHTML(lang) {
    return `
        <div class="list-item" data-id="${lang.id}">
            <div class="list-item-header">
                <span class="list-item-title">Language Entry</span>
                <button type="button" class="btn-remove" onclick="removeLanguage(${lang.id})" title="Remove">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Language *</label>
                    <input type="text" class="lang-name" data-id="${lang.id}" value="${lang.name}" placeholder="English" required>
                </div>
                <div class="form-group">
                    <label>Proficiency</label>
                    <select class="lang-level" data-id="${lang.id}">
                        <option value="Native" ${lang.level === 'Native' ? 'selected' : ''}>Native / Bilingual</option>
                        <option value="Fluent" ${lang.level === 'Fluent' ? 'selected' : ''}>Fluent / Professional</option>
                        <option value="Intermediate" ${lang.level === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
                        <option value="Basic" ${lang.level === 'Basic' ? 'selected' : ''}>Basic</option>
                    </select>
                </div>
            </div>
        </div>
    `;
}

function setupLanguageListeners(id) {
    const item = elements.languagesList.querySelector(`[data-id="${id}"]`);
    if (!item) return;

    const inputs = item.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const field = e.target.classList[0].replace('lang-', '');
            const language = ResumeState.languages.find(l => l.id === id);
            if (language) {
                language[field] = e.target.value;
                updatePreview();
                saveToLocalStorage();
            }
        });
    });
}

function removeLanguage(id) {
    ResumeState.languages = ResumeState.languages.filter(l => l.id !== id);
    const item = elements.languagesList.querySelector(`[data-id="${id}"]`);
    if (item) {
        item.remove();
    }
    updatePreview();
    saveToLocalStorage();
}

// ============================================
// CERTIFICATIONS MANAGEMENT
// ============================================

function addCertificationItem(data = null) {
    const id = Date.now();
    const certification = data || {
        id,
        name: '',
        issuer: '',
        date: '',
        description: ''
    };

    if (!data) {
        ResumeState.certifications.push(certification);
    }

    const itemHTML = createCertificationHTML(certification);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = itemHTML;
    elements.certificationsList.appendChild(tempDiv.firstElementChild);

    setupCertificationListeners(id);
    saveToLocalStorage();
}

function createCertificationHTML(cert) {
    return `
        <div class="list-item" data-id="${cert.id}">
            <div class="list-item-header">
                <span class="list-item-title">Certification / Project</span>
                <div class="list-item-actions">
                    <button type="button" class="btn-remove" onclick="removeCertification(${cert.id})" title="Remove">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Name *</label>
                    <input type="text" class="cert-name" data-id="${cert.id}" value="${cert.name}" placeholder="AWS Certified Developer" required>
                </div>
                <div class="form-group">
                    <label>Issuer / Organization</label>
                    <input type="text" class="cert-issuer" data-id="${cert.id}" value="${cert.issuer}" placeholder="Amazon Web Services">
                </div>
            </div>
            <div class="form-group">
                <label>Date</label>
                <input type="month" class="cert-date" data-id="${cert.id}" value="${cert.date}">
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="cert-description" data-id="${cert.id}" rows="2" placeholder="Brief description...">${cert.description}</textarea>
            </div>
        </div>
    `;
}

function setupCertificationListeners(id) {
    const item = elements.certificationsList.querySelector(`[data-id="${id}"]`);
    if (!item) return;

    const inputs = item.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const field = e.target.classList[0].replace('cert-', '');
            const certification = ResumeState.certifications.find(cert => cert.id === id);
            if (certification) {
                certification[field] = e.target.value;
                updatePreview();
                saveToLocalStorage();
            }
        });
    });
}

function removeCertification(id) {
    ResumeState.certifications = ResumeState.certifications.filter(cert => cert.id !== id);
    const item = elements.certificationsList.querySelector(`[data-id="${id}"]`);
    if (item) {
        item.remove();
    }
    updatePreview();
    saveToLocalStorage();
    showToast('Certification removed');
}

// ============================================
// PREVIEW RENDERING
// ============================================

function updatePreview() {
    const template = ResumeState.template;
    elements.resumePreview.className = `resume-preview ${template}-template`;

    const html = generateResumeHTML();
    elements.resumePreview.innerHTML = html;
}

function generateResumeHTML() {
    const template = ResumeState.template;

    switch (template) {
        case 'sidebar':
            return generateSidebarTemplate();
        case 'classic':
            return generateClassicTemplate();
        case 'minimal':
            return generateMinimalTemplate();
        case 'modern':
        default:
            return generateModernTemplate();
    }
}

function generateModernTemplate() {
    const { personal, summary, experience, education, skills, certifications, languages } = ResumeState;
    const fullName = `${personal.firstName} ${personal.lastName}`.trim() || 'Your Name';

    return `
        <div class="resume-header">
            ${personal.profileImage ? `
                <div class="profile-img-preview" style="width: 120px; height: 120px; margin: 0 auto 1.5rem; border-radius: 50%; overflow: hidden; border: 3px solid var(--primary-color);">
                    <img src="${personal.profileImage}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
            ` : ''}
            <div class="resume-name">${fullName}</div>
            ${personal.jobTitle ? `<div class="resume-title">${personal.jobTitle}</div>` : ''}
            <div class="resume-contact">
                ${personal.email ? `<span><svg style="width:14px;height:14px;display:inline;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>${personal.email}</span>` : ''}
                ${personal.phone ? `<span><svg style="width:14px;height:14px;display:inline;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>${personal.phone}</span>` : ''}
                ${personal.location ? `<span><svg style="width:14px;height:14px;display:inline;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>${personal.location}</span>` : ''}
                ${personal.linkedin ? `<span><svg style="width:14px;height:14px;display:inline;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>LinkedIn</span>` : ''}
                ${personal.github ? `<span><svg style="width:14px;height:14px;display:inline;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>GitHub</span>` : ''}
            </div>
        </div>

        ${summary ? `
            <div class="resume-section">
                <div class="section-title">Professional Summary</div>
                <div class="summary-text">${escapeHtml(summary)}</div>
            </div>
        ` : ''}

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
            <div>
                ${experience.length > 0 ? `
                    <div class="resume-section">
                        <div class="section-title">Work Experience</div>
                        ${experience.map(exp => `
                            <div class="experience-item">
                                <div class="item-header">
                                    <div>
                                        <div class="item-title">${exp.jobTitle || 'Job Title'}</div>
                                        <div class="item-subtitle">${exp.company || 'Company'}${exp.location ? `, ${exp.location}` : ''}</div>
                                    </div>
                                    <div class="item-date">${formatDateRange(exp.startDate, exp.endDate, exp.current)}</div>
                                </div>
                                ${exp.description ? `<div class="item-description">${escapeHtml(exp.description).replace(/\n/g, '<br>')}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${certifications.length > 0 ? `
                    <div class="resume-section">
                        <div class="section-title">Certifications & Projects</div>
                        ${certifications.map(cert => `
                            <div class="certification-item">
                                <div class="item-header">
                                    <div>
                                        <div class="item-title">${cert.name || 'Certification Name'}</div>
                                        ${cert.issuer ? `<div class="item-subtitle">${cert.issuer}</div>` : ''}
                                    </div>
                                    <div class="item-date">${cert.date ? formatDate(cert.date) : ''}</div>
                                </div>
                                ${cert.description ? `<div class="item-description">${escapeHtml(cert.description)}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>

            <div>
                ${education.length > 0 ? `
                    <div class="resume-section">
                        <div class="section-title">Education</div>
                        ${education.map(edu => `
                            <div class="education-item">
                                <div class="item-header">
                                    <div style="width: 100%">
                                        <div class="item-title" style="font-size: 0.9rem;">${edu.school || 'School Name'}</div>
                                        <div class="item-subtitle" style="font-size: 0.8rem;">${[edu.degree, edu.field].filter(Boolean).join(', ')}</div>
                                        <div class="item-date" style="font-size: 0.75rem;">${formatDateRange(edu.startDate, edu.endDate, edu.current)}</div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${skills.length > 0 ? `
                    <div class="resume-section">
                        <div class="section-title">Skills</div>
                        <div class="skills-list">
                            ${skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}

                ${languages.length > 0 ? `
                    <div class="resume-section">
                        <div class="section-title">Languages</div>
                        <div class="languages-list" style="display: flex; flex-direction: column; gap: 0.5rem;">
                            ${languages.map(lang => `
                                <div style="display: flex; justify-content: space-between; font-size: 0.875rem;">
                                    <span style="font-weight: 600;">${escapeHtml(lang.name)}</span>
                                    <span style="color: var(--text-muted); font-size: 0.75rem;">${lang.level}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function generateSidebarTemplate() {
    const { personal, summary, experience, education, skills, languages, certifications } = ResumeState;
    const fullName = `${personal.firstName} ${personal.lastName}`.trim() || 'Your Name';

    return `
        <div class="resume-sidebar">
            <div class="profile-img-preview">
                ${personal.profileImage ?
            `<img src="${personal.profileImage}" alt="Profile">` :
            `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" style="width: 60px; height: 60px; opacity: 0.5;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
        }
            </div>
            
            <div class="sidebar-info">
                <div class="sidebar-section-title">Contact</div>
                ${personal.email ? `<div class="sidebar-contact-item"><svg style="width:14px;height:14px;display:inline;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path></svg>${personal.email}</div>` : ''}
                ${personal.phone ? `<div class="sidebar-contact-item"><svg style="width:14px;height:14px;display:inline;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>${personal.phone}</div>` : ''}
                ${personal.location ? `<div class="sidebar-contact-item"><svg style="width:14px;height:14px;display:inline;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>${personal.location}</div>` : ''}
                ${personal.linkedin ? `<div class="sidebar-contact-item"><svg style="width:14px;height:14px;display:inline;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>LinkedIn</div>` : ''}
                ${personal.github ? `<div class="sidebar-contact-item"><svg style="width:14px;height:14px;display:inline;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>GitHub</div>` : ''}
            </div>

            ${skills.length > 0 ? `
                <div class="sidebar-info">
                    <div class="sidebar-section-title">Skills</div>
                    ${skills.map((skill, index) => {
            const level = 100 - (index * 5); // Mocking levels
            return `
                        <div class="sidebar-skill-item">
                            <div class="skill-label"><span>${escapeHtml(skill)}</span><span>${level}%</span></div>
                            <div class="skill-bar"><div class="skill-progress" style="width: ${level}%"></div></div>
                        </div>
                    `;
        }).join('')}
                </div>
            ` : ''}

            ${languages.length > 0 ? `
                <div class="sidebar-info">
                    <div class="sidebar-section-title">Languages</div>
                    ${languages.map(lang => `
                        <div class="sidebar-contact-item" style="justify-content: space-between;">
                            <span>${escapeHtml(lang.name)}</span>
                            <span style="opacity: 0.7; font-size: 0.75rem;">${lang.level}</span>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
        
        <div class="resume-main">
            <div class="resume-header">
                <div class="resume-name">${fullName}</div>
                ${personal.jobTitle ? `<div class="resume-title">${personal.jobTitle}</div>` : ''}
            </div>

            ${summary ? `
                <div class="resume-section">
                    <div class="section-title">Profile</div>
                    <div class="summary-text">${escapeHtml(summary)}</div>
                </div>
            ` : ''}

            ${experience.length > 0 ? `
                <div class="resume-section">
                    <div class="section-title">Experience</div>
                    ${experience.map(exp => `
                        <div class="experience-item">
                            <div class="item-header">
                                <div class="item-title">${exp.jobTitle || 'Job Title'}</div>
                                <div class="item-date">${formatDateRange(exp.startDate, exp.endDate, exp.current)}</div>
                            </div>
                            <div class="item-subtitle">${exp.company || 'Company'}${exp.location ? `, ${exp.location}` : ''}</div>
                            ${exp.description ? `<div class="item-description">${escapeHtml(exp.description).replace(/\n/g, '<br>')}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            ${education.length > 0 ? `
                <div class="resume-section">
                    <div class="section-title">Education</div>
                    ${education.map(edu => `
                        <div class="education-item">
                            <div class="item-header">
                                <div class="item-title">${edu.school || 'School Name'}</div>
                                <div class="item-date">${formatDateRange(edu.startDate, edu.endDate, edu.current)}</div>
                            </div>
                            <div class="item-subtitle">${[edu.degree, edu.field].filter(Boolean).join(' in ')}</div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            ${certifications.length > 0 ? `
                <div class="resume-section">
                    <div class="section-title">Certifications</div>
                    ${certifications.map(cert => `
                        <div class="certification-item">
                            <div class="item-header">
                                <div class="item-title">${cert.name}</div>
                                <div class="item-date">${cert.date ? formatDate(cert.date) : ''}</div>
                            </div>
                            ${cert.issuer ? `<div class="item-subtitle">${cert.issuer}</div>` : ''}
                            ${cert.description ? `<div class="item-description">${escapeHtml(cert.description)}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;
}

function generateClassicTemplate() {
    const { personal, summary, experience, education, skills, languages, certifications } = ResumeState;
    const fullName = `${personal.firstName} ${personal.lastName}`.trim() || 'Your Name';

    return `
        <div class="resume-header" style="text-align: center;">
            <div class="resume-name" style="font-size: 2.5rem; border: none; margin-bottom: 0.5rem;">${fullName}</div>
            ${personal.jobTitle ? `<div class="resume-title" style="font-size: 1.2rem; margin-bottom: 1rem;">${personal.jobTitle}</div>` : ''}
            <div class="resume-contact" style="justify-content: center; border-top: 1px solid #000; padding-top: 0.5rem;">
                ${[personal.email, personal.phone, personal.location, personal.linkedin ? 'LinkedIn' : '', personal.github ? 'GitHub' : ''].filter(Boolean).join('  •  ')}
            </div>
        </div>

        ${summary ? `
            <div class="resume-section">
                <div class="section-title">Professional Summary</div>
                <div class="summary-text">${escapeHtml(summary)}</div>
            </div>
        ` : ''}

        ${experience.length > 0 ? `
            <div class="resume-section">
                <div class="section-title">Work Experience</div>
                ${experience.map(exp => `
                    <div class="experience-item">
                        <div class="item-header">
                            <div class="item-title">${exp.jobTitle}</div>
                            <div class="item-date">${formatDateRange(exp.startDate, exp.endDate, exp.current)}</div>
                        </div>
                        <div class="item-subtitle" style="font-weight: 700;">${exp.company}${exp.location ? `, ${exp.location}` : ''}</div>
                        ${exp.description ? `<div class="item-description">${escapeHtml(exp.description)}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        ` : ''}

        ${education.length > 0 ? `
            <div class="resume-section">
                <div class="section-title">Education</div>
                ${education.map(edu => `
                    <div class="education-item">
                        <div class="item-header">
                            <div class="item-title">${edu.school}</div>
                            <div class="item-date">${formatDateRange(edu.startDate, edu.endDate, edu.current)}</div>
                        </div>
                        <div class="item-subtitle">${edu.degree}${edu.field ? ` in ${edu.field}` : ''}</div>
                    </div>
                `).join('')}
            </div>
        ` : ''}

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
            ${skills.length > 0 ? `
                <div class="resume-section">
                    <div class="section-title">Skills</div>
                    <div class="skills-list">
                        ${skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                    </div>
                </div>
            ` : ''}
            
            ${languages.length > 0 ? `
                <div class="resume-section">
                    <div class="section-title">Languages</div>
                    <div class="skills-list">
                        ${languages.map(lang => `<span class="skill-item">${escapeHtml(lang.name)} (${lang.level})</span>`).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `;
}

function generateMinimalTemplate() {
    const { personal, summary, experience, education, skills, certifications } = ResumeState;
    const fullName = `${personal.firstName} ${personal.lastName}`.trim() || 'Your Name';

    return `
        <div class="resume-header">
            <div class="resume-name">${fullName}</div>
            <div class="resume-title">${personal.jobTitle || ''}</div>
            <div class="resume-contact">
                ${[personal.email, personal.phone, personal.location].filter(Boolean).join('  ·  ')}
            </div>
            <div class="resume-contact" style="margin-top: 0.25rem;">
                ${[personal.linkedin ? 'LinkedIn' : '', personal.github ? 'GitHub' : '', personal.website ? 'Portfolio' : ''].filter(Boolean).join('  ·  ')}
            </div>
        </div>

        ${summary ? `<div class="resume-section"><div class="section-title">About</div><div class="summary-text">${escapeHtml(summary)}</div></div>` : ''}

        ${experience.length > 0 ? `
            <div class="resume-section">
                <div class="section-title">Experience</div>
                ${experience.map(exp => `
                    <div class="experience-item">
                        <div class="item-header">
                            <div class="item-title">${exp.jobTitle}</div>
                            <div class="item-date">${formatDateRange(exp.startDate, exp.endDate, exp.current)}</div>
                        </div>
                        <div class="item-subtitle">${exp.company}</div>
                        ${exp.description ? `<div class="item-description">${escapeHtml(exp.description)}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        ` : ''}

        ${education.length > 0 ? `
            <div class="resume-section">
                <div class="section-title">Education</div>
                ${education.map(edu => `
                    <div class="education-item">
                        <div class="item-header">
                            <div class="item-title">${edu.school}</div>
                            <div class="item-date">${formatDateRange(edu.startDate, edu.endDate, edu.current)}</div>
                        </div>
                        <div class="item-subtitle">${edu.degree}</div>
                    </div>
                `).join('')}
            </div>
        ` : ''}

        ${skills.length > 0 ? `
            <div class="resume-section">
                <div class="section-title">Expertise</div>
                <div class="skills-list">
                    ${skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                </div>
            </div>
        ` : ''}
    `;
}


// ============================================
// UTILITY FUNCTIONS
// ============================================

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function formatDateRange(startDate, endDate, isCurrent) {
    if (!startDate) return '';
    const start = formatDate(startDate);
    const end = isCurrent ? 'Present' : (endDate ? formatDate(endDate) : '');
    return end ? `${start} - ${end}` : start;
}

// ============================================
// FORM VALIDATION
// ============================================

function validateField(input) {
    const value = input.value.trim();
    const errorElement = input.parentElement.querySelector('.error-message');

    let isValid = true;
    let errorMessage = '';

    if (input.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required';
    } else if (input.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        }
    } else if (input.type === 'tel' && value) {
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        if (!phoneRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid phone number';
        }
    }

    if (!isValid) {
        input.classList.add('error');
        if (errorElement) {
            errorElement.textContent = errorMessage;
        }
    } else {
        input.classList.remove('error');
        if (errorElement) {
            errorElement.textContent = '';
        }
    }

    return isValid;
}

// ============================================
// TEMPLATE MANAGEMENT
// ============================================

function handleTemplateChange(e) {
    ResumeState.template = e.target.value;
    updatePreview();
    saveToLocalStorage();
}

// ============================================
// ZOOM CONTROLS
// ============================================

function adjustZoom(delta) {
    const newZoom = ResumeState.zoom + delta;
    if (newZoom >= 50 && newZoom <= 150) {
        ResumeState.zoom = newZoom;
        elements.zoomLevel.textContent = `${newZoom}%`;
        const factor = newZoom / 100;
        elements.resumePreview.style.setProperty('--zoom-factor', factor);
        elements.resumePreview.style.transform = `scale(${factor})`;
    }
}

// ============================================
// DARK MODE
// ============================================

function toggleDarkMode() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');

    const moonIcon = elements.darkModeToggle.querySelector('.icon-moon');
    const sunIcon = elements.darkModeToggle.querySelector('.icon-sun');

    if (isDark) {
        moonIcon.classList.remove('hidden');
        sunIcon.classList.add('hidden');
    } else {
        moonIcon.classList.add('hidden');
        sunIcon.classList.remove('hidden');
    }

    localStorage.setItem('darkMode', !isDark);
}

function applyTheme() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.setAttribute('data-theme', 'dark');
        elements.darkModeToggle.querySelector('.icon-moon').classList.add('hidden');
        elements.darkModeToggle.querySelector('.icon-sun').classList.remove('hidden');
    }
}

// ============================================
// PRINT FUNCTIONALITY
// ============================================

function printResume() {
    window.print();
}

// ============================================
// RESET FUNCTIONALITY
// ============================================

function resetForm() {
    if (!confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
        return;
    }

    // Reset state
    ResumeState.personal = {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        website: '',
        jobTitle: ''
    };
    ResumeState.summary = '';
    ResumeState.experience = [];
    ResumeState.education = [];
    ResumeState.skills = [];
    ResumeState.certifications = [];

    // Clear form inputs
    elements.form.reset();
    elements.summaryCount.textContent = '0';

    // Clear dynamic lists
    elements.experienceList.innerHTML = '';
    elements.educationList.innerHTML = '';
    elements.certificationsList.innerHTML = '';
    renderSkills();

    // Update preview
    updatePreview();

    // Clear localStorage
    localStorage.removeItem('resumeData');

    showToast('Form reset successfully');
}

// ============================================
// LOCAL STORAGE
// ============================================

function saveToLocalStorage() {
    try {
        localStorage.setItem('resumeData', JSON.stringify(ResumeState));
    } catch (e) {
        console.warn('Could not save to localStorage:', e);
    }
}

// ============================================
// DATA IMPORT/EXPORT & MANAGEMENT
// ============================================

function exportData() {
    const dataStr = JSON.stringify(ResumeState, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `resume_${ResumeState.personal.lastName || 'data'}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    showToast('Resume exported successfully');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            Object.assign(ResumeState, data);
            populateForm();
            updatePreview();
            saveToLocalStorage();
            showToast('Resume imported successfully');
        } catch (error) {
            console.error('Import error:', error);
            showToast('Invalid JSON file');
        }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
}

function moveItem(type, id, direction) {
    const list = ResumeState[type];
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return;

    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= list.length) return;

    // Swap items
    const temp = list[index];
    list[index] = list[newIndex];
    list[newIndex] = temp;

    // Refresh display
    if (type === 'experience') {
        elements.experienceList.innerHTML = '';
        list.forEach(item => addExperienceItem(item));
    } else if (type === 'education') {
        elements.educationList.innerHTML = '';
        list.forEach(item => addEducationItem(item));
    }

    updatePreview();
    saveToLocalStorage();
}

function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem('resumeData');
        if (saved) {
            const data = JSON.parse(saved);
            Object.assign(ResumeState, data);
            populateForm();
        }
    } catch (e) {
        console.warn('Could not load from localStorage:', e);
    }
}

function populateForm() {
    const { personal, summary, experience, education, skills, certifications, languages, template } = ResumeState;

    // Personal info
    elements.firstName.value = personal.firstName || '';
    elements.lastName.value = personal.lastName || '';
    elements.email.value = personal.email || '';
    elements.phone.value = personal.phone || '';
    elements.location.value = personal.location || '';
    elements.linkedin.value = personal.linkedin || '';
    elements.github.value = personal.github || '';
    elements.website.value = personal.website || '';
    elements.jobTitle.value = personal.jobTitle || '';

    // Summary
    elements.summary.value = summary || '';
    elements.summaryCount.textContent = summary ? summary.length : '0';

    // Template
    elements.templateSelect.value = template || 'modern';

    // Experience
    elements.experienceList.innerHTML = '';
    experience.forEach(exp => addExperienceItem(exp));

    // Education
    elements.educationList.innerHTML = '';
    education.forEach(edu => addEducationItem(edu));

    // Skills
    renderSkills();

    // Certifications
    elements.certificationsList.innerHTML = '';
    certifications.forEach(cert => addCertificationItem(cert));

    // Languages
    elements.languagesList.innerHTML = '';
    languages.forEach(lang => addLanguageItem(lang));
}

// ============================================
// VIEW MANAGEMENT
// ============================================

function showBuilder() {
    elements.hero.classList.add('hidden');
    elements.features.classList.add('hidden');
    elements.builder.classList.add('active');
    elements.builderHeader.classList.remove('hidden');
    elements.navbar.classList.add('builder-mode');
    
    window.scrollTo(0, 0);
    window.location.hash = 'builder';
}

function showHero() {
    elements.hero.classList.remove('hidden');
    elements.features.classList.remove('hidden');
    elements.builder.classList.remove('active');
    elements.builderHeader.classList.add('hidden');
    elements.navbar.classList.remove('builder-mode');
    
    window.location.hash = '';
}

// ============================================
// SAMPLE DATA
// ============================================

function loadSampleData() {
    const sampleData = {
        personal: {
            firstName: 'Andrew',
            lastName: 'Jansah',
            email: 'andrew.jansah@example.com',
            phone: '+1 (555) 000-1111',
            location: 'San Francisco, CA',
            linkedin: 'https://linkedin.com/in/andrewjansah',
            github: 'https://github.com/andrewjansah',
            website: 'https://andrewjansah.tech',
            jobTitle: 'Senior Software Engineer',
            profileImage: ''
        },
        summary: 'Dedicated and innovative Senior Software Engineer with 8+ years of experience in building scalable web applications. Proven track record of leading teams and delivering high-quality solutions in fast-paced environments.',
        experience: [
            {
                id: 1,
                jobTitle: 'Senior Full Stack Developer',
                company: 'Tech Innovations Inc.',
                location: 'San Francisco, CA',
                startDate: '2021-01',
                endDate: '',
                current: true,
                description: 'Leading the development of a microservices-based e-learning platform. \nOptimized database queries, reducing load times by 40%.'
            },
            {
                id: 2,
                jobTitle: 'Software Engineer',
                company: 'Global Solutions',
                location: 'Austin, TX',
                startDate: '2018-06',
                endDate: '2020-12',
                current: false,
                description: 'Developed and maintained various client-facing applications using React and Node.js.'
            }
        ],
        education: [
            {
                id: 3,
                school: 'University of Technology',
                degree: 'Master of Science',
                field: 'Computer Science',
                location: 'Austin, TX',
                startDate: '2016-09',
                endDate: '2018-05',
                current: false
            }
        ],
        skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker', 'GraphQL'],
        languages: [
            { id: 4, name: 'English', level: 'Native' },
            { id: 5, name: 'Spanish', level: 'Fluent' }
        ],
        certifications: [
            {
                id: 6,
                name: 'AWS Certified Solutions Architect',
                issuer: 'Amazon Web Services',
                date: '2022-03',
                description: 'Professional certification for designing distributed systems on AWS.'
            }
        ],
        template: 'modern',
        zoom: 100
    };

    if (confirm('Load sample data? This will overwrite your current progress.')) {
        Object.assign(ResumeState, sampleData);
        populateForm();
        updatePreview();
        saveToLocalStorage();
        showBuilder();
        showToast('Sample data loaded successfully');
    }
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(message) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.add('show');
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

function renderAllSections() {
    renderSkills();
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(message) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.add('show');

    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// ============================================
// CHECKBOX STYLES (Add to CSS dynamically)
// ============================================

const checkboxStyles = `
    .checkbox-label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .checkbox-label input[type="checkbox"] {
        width: 18px;
        height: 18px;
        cursor: pointer;
        accent-color: var(--primary-color);
    }
`;

// Inject checkbox styles
const styleSheet = document.createElement('style');
styleSheet.textContent = checkboxStyles;
document.head.appendChild(styleSheet);
