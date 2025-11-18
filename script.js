// ============== THEME TOGGLE ==============
const themeToggleBtn = document.getElementById('themeToggleBtn');
const body = document.body;

// Set dark theme as default
if (!localStorage.getItem('theme')) {
    body.classList.add('dark-theme');
    localStorage.setItem('theme', 'dark');
}

// Load saved theme preference
window.addEventListener('DOMContentLoaded', function() {
    const savedTheme = localStorage.getItem('theme');
    const icon = themeToggleBtn.querySelector('i');
    
    if (savedTheme === 'light') {
        body.classList.remove('dark-theme');
        body.classList.add('light-theme');
        if (icon) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    } else {
        body.classList.add('dark-theme');
        body.classList.remove('light-theme');
        if (icon) {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }
});

// Theme toggle functionality
if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const icon = themeToggleBtn.querySelector('i');
        
        if (body.classList.contains('dark-theme')) {
            // Switch to light theme
            body.classList.remove('dark-theme');
            body.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
            
            if (icon) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            }
        } else {
            // Switch to dark theme
            body.classList.remove('light-theme');
            body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
            
            if (icon) {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        }
    });
}

// ============== ADVANCED SEARCH FUNCTIONALITY ==============
const searchInput = document.getElementById('searchInput');
let searchResults = [];

function performSearch(searchTerm) {
    searchTerm = searchTerm.toLowerCase().trim();
    searchResults = [];
    
    if (!searchTerm) {
        hideSearchResults();
        return;
    }
    
    // Search in all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        const pageId = page.id;
        const pageTitle = page.querySelector('.page-title, .section-title, h1, h2');
        const pageContent = page.textContent.toLowerCase();
        
        if (pageContent.includes(searchTerm)) {
            searchResults.push({
                type: 'page',
                id: pageId,
                title: pageTitle ? pageTitle.textContent : pageId.charAt(0).toUpperCase() + pageId.slice(1),
                matches: countMatches(pageContent, searchTerm)
            });
        }
    });
    
    // Search in projects
    const projects = document.querySelectorAll('.project-card');
    projects.forEach((project, index) => {
        const projectTitle = project.querySelector('h3');
        const projectDesc = project.querySelector('p');
        const projectTags = project.querySelectorAll('.project-tags span');
        
        const searchableText = `${projectTitle?.textContent || ''} ${projectDesc?.textContent || ''} ${Array.from(projectTags).map(t => t.textContent).join(' ')}`.toLowerCase();
        
        if (searchableText.includes(searchTerm)) {
            searchResults.push({
                type: 'project',
                id: 'projects',
                title: projectTitle ? projectTitle.textContent : `Project ${index + 1}`,
                description: projectDesc?.textContent.substring(0, 80) + '...',
                element: project,
                matches: countMatches(searchableText, searchTerm)
            });
        }
    });
    
    // Search in skills
    const skills = document.querySelectorAll('.skill-item span, .tech-badge');
    skills.forEach(skill => {
        const skillText = skill.textContent.toLowerCase();
        if (skillText.includes(searchTerm)) {
            searchResults.push({
                type: 'skill',
                id: 'skills',
                title: skill.textContent,
                matches: countMatches(skillText, searchTerm)
            });
        }
    });
    
    // Search in services
    const services = document.querySelectorAll('.service-card, .service-detail-card');
    services.forEach((service, index) => {
        const serviceTitle = service.querySelector('h3');
        const serviceDesc = service.querySelector('p');
        const searchableText = `${serviceTitle?.textContent || ''} ${serviceDesc?.textContent || ''}`.toLowerCase();
        
        if (searchableText.includes(searchTerm)) {
            searchResults.push({
                type: 'service',
                id: 'services',
                title: serviceTitle ? serviceTitle.textContent : `Service ${index + 1}`,
                description: serviceDesc?.textContent.substring(0, 80) + '...',
                matches: countMatches(searchableText, searchTerm)
            });
        }
    });
    
    // Sort by relevance (number of matches)
    searchResults.sort((a, b) => b.matches - a.matches);
    
    // Display search results
    displaySearchResults(searchTerm);
}

function countMatches(text, term) {
    const regex = new RegExp(term, 'gi');
    return (text.match(regex) || []).length;
}

function displaySearchResults(searchTerm) {
    // Remove existing search dropdown
    const existingDropdown = document.querySelector('.search-dropdown');
    if (existingDropdown) {
        existingDropdown.remove();
    }
    
    if (searchResults.length === 0) {
        showNoResults(searchTerm);
        return;
    }
    
    // Create search dropdown
    const dropdown = document.createElement('div');
    dropdown.className = 'search-dropdown';
    dropdown.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        margin-top: 10px;
        background: var(--secondary);
        border: 1px solid rgba(249, 163, 44, 0.3);
        border-radius: 12px;
        max-height: 400px;
        overflow-y: auto;
        z-index: 1000;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(10px);
    `;
    
    // Add results header
    const header = document.createElement('div');
    header.style.cssText = `
        padding: 15px 20px;
        border-bottom: 1px solid rgba(249, 163, 44, 0.2);
        color: var(--text-secondary);
        font-size: 14px;
        font-weight: 600;
    `;
    header.textContent = `Found ${searchResults.length} result${searchResults.length > 1 ? 's' : ''} for "${searchTerm}"`;
    dropdown.appendChild(header);
    
    // Add results (max 10)
    const maxResults = Math.min(searchResults.length, 10);
    for (let i = 0; i < maxResults; i++) {
        const result = searchResults[i];
        const resultItem = document.createElement('div');
        resultItem.className = 'search-result-item';
        resultItem.style.cssText = `
            padding: 15px 20px;
            border-bottom: 1px solid rgba(249, 163, 44, 0.1);
            cursor: pointer;
            transition: var(--transition);
        `;
        
        const typeIcon = {
            'page': '📄',
            'project': '💼',
            'skill': '⚡',
            'service': '🛠️'
        };
        
        resultItem.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
                <span style="font-size: 20px;">${typeIcon[result.type] || '📌'}</span>
                <strong style="color: var(--text); font-size: 15px;">${result.title}</strong>
                <span style="margin-left: auto; font-size: 12px; color: var(--accent); background: rgba(249, 163, 44, 0.1); padding: 3px 8px; border-radius: 5px;">${result.type}</span>
            </div>
            ${result.description ? `<div style="color: var(--text-secondary); font-size: 13px; margin-left: 30px;">${result.description}</div>` : ''}
        `;
        
        resultItem.addEventListener('mouseenter', () => {
            resultItem.style.background = 'rgba(249, 163, 44, 0.1)';
            resultItem.style.paddingLeft = '25px';
        });
        
        resultItem.addEventListener('mouseleave', () => {
            resultItem.style.background = 'transparent';
            resultItem.style.paddingLeft = '20px';
        });
        
        resultItem.addEventListener('click', () => {
            navigateToResult(result);
            hideSearchResults();
            searchInput.value = '';
        });
        
        dropdown.appendChild(resultItem);
    }
    
    // Add "View all results" if more than 10
    if (searchResults.length > 10) {
        const viewAll = document.createElement('div');
        viewAll.style.cssText = `
            padding: 15px 20px;
            text-align: center;
            color: var(--accent);
            font-weight: 600;
            cursor: pointer;
            font-size: 14px;
        `;
        viewAll.textContent = `View all ${searchResults.length} results`;
        viewAll.addEventListener('click', () => {
            showAllSearchResults(searchTerm);
        });
        dropdown.appendChild(viewAll);
    }
    
    searchInput.parentElement.appendChild(dropdown);
}

function showNoResults(searchTerm) {
    const dropdown = document.createElement('div');
    dropdown.className = 'search-dropdown';
    dropdown.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        margin-top: 10px;
        background: var(--secondary);
        border: 1px solid rgba(249, 163, 44, 0.3);
        border-radius: 12px;
        padding: 30px 20px;
        z-index: 1000;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        text-align: center;
    `;
    
    dropdown.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 15px;">🔍</div>
        <div style="color: var(--text); font-size: 16px; font-weight: 600; margin-bottom: 5px;">No results found</div>
        <div style="color: var(--text-secondary); font-size: 14px;">Try searching for projects, skills, or services</div>
    `;
    
    searchInput.parentElement.appendChild(dropdown);
}

function navigateToResult(result) {
    // Navigate to the page
    showPage(result.id);
    
    // If it's a project or specific element, scroll to it
    setTimeout(() => {
        if (result.element) {
            result.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Highlight the element briefly
            result.element.style.boxShadow = '0 0 30px rgba(249, 163, 44, 0.6)';
            result.element.style.transform = 'scale(1.02)';
            
            setTimeout(() => {
                result.element.style.boxShadow = '';
                result.element.style.transform = '';
            }, 2000);
        }
    }, 300);
}

function hideSearchResults() {
    const dropdown = document.querySelector('.search-dropdown');
    if (dropdown) {
        dropdown.remove();
    }
}

function showAllSearchResults(searchTerm) {
    hideSearchResults();
    
    // Create a modal with all results
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: var(--primary);
        border: 1px solid rgba(249, 163, 44, 0.3);
        border-radius: 16px;
        max-width: 800px;
        width: 100%;
        max-height: 80vh;
        overflow-y: auto;
        padding: 30px;
    `;
    
    modalContent.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="color: var(--text); font-size: 24px;">Search Results for "${searchTerm}"</h2>
            <button onclick="this.closest('.search-modal').remove()" style="background: transparent; border: none; color: var(--accent); font-size: 24px; cursor: pointer;">✕</button>
        </div>
        <div style="color: var(--text-secondary); margin-bottom: 20px;">${searchResults.length} results found</div>
    `;
    
    // Add all results
    searchResults.forEach(result => {
        const item = document.createElement('div');
        item.style.cssText = `
            padding: 15px;
            margin-bottom: 10px;
            background: rgba(249, 163, 44, 0.05);
            border: 1px solid rgba(249, 163, 44, 0.2);
            border-radius: 10px;
            cursor: pointer;
            transition: var(--transition);
        `;
        
        item.innerHTML = `
            <strong style="color: var(--text);">${result.title}</strong>
            <span style="margin-left: 10px; font-size: 12px; color: var(--accent);">[${result.type}]</span>
            ${result.description ? `<div style="color: var(--text-secondary); font-size: 14px; margin-top: 5px;">${result.description}</div>` : ''}
        `;
        
        item.addEventListener('click', () => {
            navigateToResult(result);
            modal.remove();
        });
        
        item.addEventListener('mouseenter', () => {
            item.style.background = 'rgba(249, 163, 44, 0.15)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.background = 'rgba(249, 163, 44, 0.05)';
        });
        
        modalContent.appendChild(item);
    });
    
    modal.className = 'search-modal';
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Search input event listeners
if (searchInput) {
    // Real-time search as user types
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value;
        if (searchTerm.length >= 2) {
            performSearch(searchTerm);
        } else {
            hideSearchResults();
        }
    });
    
    // Search on Enter key
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            const searchTerm = searchInput.value.trim();
            if (searchTerm && searchResults.length > 0) {
                navigateToResult(searchResults[0]);
                hideSearchResults();
                searchInput.value = '';
            }
        }
        
        // Close dropdown on Escape
        if (e.key === 'Escape') {
            hideSearchResults();
        }
    });
    
    // Close search results when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !e.target.closest('.search-dropdown')) {
            hideSearchResults();
        }
    });
}

// ============== PAGE NAVIGATION ==============
function showPage(pageId) {
    // Remove active class from all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Add active class to selected page
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate the clicked nav link
    const activeLink = document.querySelector(`[onclick="showPage('${pageId}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Close sidebar on mobile after navigation
    if (window.innerWidth <= 768) {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.remove('active');
        }
    }
    
    // Scroll to top smoothly
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ============== SIDEBAR TOGGLE (MOBILE) ==============
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.querySelector('.mobile-toggle');
    
    if (window.innerWidth <= 768 && sidebar && toggle) {
        if (!sidebar.contains(event.target) && !toggle.contains(event.target)) {
            sidebar.classList.remove('active');
        }
    }
});

// ============== PROJECT FILTERING ==============
function filterProjects(category) {
    const projectCards = document.querySelectorAll('.project-card');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Update active filter button
    filterButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter projects
    projectCards.forEach(card => {
        if (category === 'all') {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            }, 10);
        } else {
            const cardCategory = card.getAttribute('data-category');
            if (cardCategory === category) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 10);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        }
    });
}

// ============== CONTACT FORM HANDLING ==============
function handleContactSubmit(event) {
    event.preventDefault();
    
    // Get form data
    const form = event.target;
    const formData = new FormData(form);
    
    // Show success message
    alert('Thank you for your message! I will get back to you within 24 hours.');
    
    // Reset form
    form.reset();
}

// ============== RESUME DOWNLOAD ==============
function downloadResume() {
    alert('Resume download started! In a real implementation, this would download your CV.');
}

// ============== PROJECT MODAL ==============
function openProjectModal(projectId) {
    alert(`Opening detailed view for project ${projectId}. In a full implementation, this would show a modal with more project details, screenshots, and live demo links.`);
}

// ============== SMOOTH SCROLL FOR ANCHOR LINKS ==============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// ============== SKILL BAR ANIMATION ==============
function animateSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const width = bar.style.width;
                bar.style.width = '0%';
                setTimeout(() => {
                    bar.style.width = width;
                }, 100);
                observer.unobserve(bar);
            }
        });
    }, {
        threshold: 0.5
    });
    
    skillBars.forEach(bar => observer.observe(bar));
}

// ============== LAZY LOADING IMAGES ==============
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// ============== SCROLL TO TOP BUTTON ==============
function createScrollToTopButton() {
    const button = document.createElement('button');
    button.innerHTML = '↑';
    button.className = 'scroll-to-top';
    button.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(135deg, #f9a32c, #e08a1a);
        color: #1a1f2e;
        border: 1px solid rgba(249, 163, 44, 0.3);
        font-size: 24px;
        font-weight: bold;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 999;
        box-shadow: 0 4px 15px rgba(249, 163, 44, 0.4);
    `;
    
    document.body.appendChild(button);
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            button.style.opacity = '1';
            button.style.visibility = 'visible';
        } else {
            button.style.opacity = '0';
            button.style.visibility = 'hidden';
        }
    });
    
    button.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    button.addEventListener('mouseenter', () => {
        button.style.transform = 'translateY(-5px) scale(1.1)';
        button.style.boxShadow = '0 8px 25px rgba(249, 163, 44, 0.5)';
    });
    
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'translateY(0) scale(1)';
        button.style.boxShadow = '0 4px 15px rgba(249, 163, 44, 0.4)';
    });
}

// ============== FORM VALIDATION ==============
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return re.test(phone.replace(/\s/g, ''));
}

// ============== INITIALIZE ON PAGE LOAD ==============
window.addEventListener('DOMContentLoaded', function() {
    // Initialize animations
    animateSkillBars();
    
    // Initialize lazy loading
    lazyLoadImages();
    
    // Create scroll to top button
    createScrollToTopButton();
    
    // Add fade-in animation to page elements
    const fadeElements = document.querySelectorAll('.service-card, .project-card, .testimonial-card, .achievement-card, .interest-card');
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                fadeObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });
    
    fadeElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'all 0.5s ease';
        fadeObserver.observe(element);
    });
    
    // Add real-time validation to contact form
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        const emailInput = contactForm.querySelector('input[type="email"]');
        const phoneInput = contactForm.querySelector('input[type="tel"]');
        
        if (emailInput) {
            emailInput.addEventListener('blur', function() {
                if (this.value && !validateEmail(this.value)) {
                    this.style.borderColor = '#ef4444';
                    this.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
                } else {
                    this.style.borderColor = '';
                    this.style.boxShadow = '';
                }
            });
        }
        
        if (phoneInput) {
            phoneInput.addEventListener('blur', function() {
                if (this.value && !validatePhone(this.value)) {
                    this.style.borderColor = '#ef4444';
                    this.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
                } else {
                    this.style.borderColor = '';
                    this.style.boxShadow = '';
                }
            });
        }
    }
    
    console.log('Portfolio initialized successfully! 🚀');
});

// ============== ANALYTICS TRACKING (PLACEHOLDER) ==============
function trackPageView(pageName) {
    console.log(`Page viewed: ${pageName}`);
    // In production, integrate with Google Analytics or similar
    // gtag('event', 'page_view', { page_path: pageName });
}

// ============== EXPORT FUNCTIONS ==============
window.portfolioFunctions = {
    showPage,
    toggleSidebar,
    filterProjects,
    handleContactSubmit,
    downloadResume,
    openProjectModal,
    trackPageView
};

// ============== TYPING EFFECT (OPTIONAL) ==============
function initTypingEffect() {
    const heroTextElement = document.querySelector('.hero-text h1');
    if (!heroTextElement) return;
    
    const text = heroTextElement.textContent;
    heroTextElement.textContent = '';
    let i = 0;
    
    function typeWriter() {
        if (i < text.length) {
            heroTextElement.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    }
    
    // Uncomment to enable typing effect
    // typeWriter();
}

// ============== PARTICLE BACKGROUND (OPTIONAL) ==============
function createParticleBackground() {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
        pointer-events: none;
    `;
    document.body.prepend(canvas);
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2 + 1,
            speedX: Math.random() * 0.5 - 0.25,
            speedY: Math.random() * 0.5 - 0.25
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;
            
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(249, 163, 44, 0.3)';
            ctx.fill();
        });
        
        requestAnimationFrame(animate);
    }
    
    // Uncomment to enable particle background
    // animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Initialize optional features
// createParticleBackground();