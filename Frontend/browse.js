/* ═══════════════════════════════════════════════════
   FrameHire — browse.js
   Browse freelancers page — load & render freelancer cards
   ═══════════════════════════════════════════════════ */

const BACKEND = 'http://127.0.0.1:8000';
let allFreelancers = [];

(function browseInit() {
    const token = localStorage.getItem('token');

    // Auth guard
    if (!token) {
        window.location.href = 'Mainpage.html';
        return;
    }

    loadFreelancers();
})();

async function loadFreelancers() {
    const loadingEl = document.getElementById('browse-loading');
    const emptyEl = document.getElementById('browse-empty');
    const gridEl = document.getElementById('freelancer-grid');

    try {
        const res = await fetch(`${BACKEND}/freelancer/`);
        if (!res.ok) throw new Error('Failed to load freelancers');

        allFreelancers = await res.json();

        loadingEl.style.display = 'none';

        if (allFreelancers.length === 0) {
            emptyEl.style.display = 'flex';
            return;
        }

        gridEl.style.display = 'grid';
        populateCategoryFilter();
        renderGrid(allFreelancers);

    } catch (err) {
        console.error('Browse error:', err);
        loadingEl.style.display = 'none';
        emptyEl.style.display = 'flex';
        emptyEl.querySelector('p').textContent = 'Unable to load freelancers. Please try again.';
    }
}

function populateCategoryFilter() {
    const filterEl = document.getElementById('category-filter');
    if (!filterEl) return;

    // Extract unique categories
    const categories = [...new Set(allFreelancers
        .map(f => f.category || 'Uncategorized')
        .filter(Boolean)
    )].sort();

    // Clear existing options except "All Categories"
    filterEl.innerHTML = '<option value="">All Categories</option>';

    // Add each category as an option
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filterEl.appendChild(option);
    });
}

function renderGrid(freelancers) {
    const gridEl = document.getElementById('freelancer-grid');
    if (!gridEl) return;

    gridEl.innerHTML = freelancers.map(f => {
        // Generate display name from primary skill (email is not in the API response)
        const primarySkill = f.skills ? f.skills.split(',')[0].trim() : 'Freelancer';
        const name = primarySkill + ' Expert';
        const skillWords = primarySkill.split(' ');
        const initials = skillWords.length >= 2
            ? (skillWords[0][0] + skillWords[1][0]).toUpperCase()
            : primarySkill.substring(0, 2).toUpperCase();

        const skills = f.skills
            ? f.skills.split(',').map(s => s.trim()).slice(0, 4)
            : [];
        const bio = f.bio || 'No bio provided.';
        const category = f.category || 'Uncategorized';
        const rate = f.price_per_project ? 'From ₹' + f.price_per_project : 'Rate not set';
        const exp = f.experience_years !== undefined ? f.experience_years + ' yr' + (f.experience_years !== 1 ? 's' : '') : '—';

        return `
            <div class="freelancer-card reveal" data-skills="${escHtml(f.skills || '')}" data-category="${escHtml(category)}" data-name="${escHtml(name)}">
                <div class="fc-top">
                    <div class="fc-avatar">${initials}</div>
                    <div class="fc-meta">
                        <h3 class="fc-name">${escHtml(name)}</h3>
                        <span class="fc-rate">${escHtml(rate)}</span>
                    </div>
                </div>
                <div class="fc-category">📁 ${escHtml(category)}</div>
                <div class="fc-exp">⏱ ${escHtml(exp)} experience</div>
                <p class="fc-bio">${escHtml(bio.length > 120 ? bio.slice(0, 117) + '…' : bio)}</p>
                <div class="fc-skills">
                    ${skills.map(s => `<span class="skill-tag">${escHtml(s)}</span>`).join('')}
                    ${f.skills && f.skills.split(',').length > 4 ? `<span class="skill-tag muted">+${f.skills.split(',').length - 4} more</span>` : ''}
                </div>
                <a href="freelancer-profile.html?id=${escHtml(String(f.id))}" class="btn btn-primary fc-btn">View Profile</a>
            </div>
        `;
    }).join('');

    // Trigger scroll-reveal for new cards
    const cards = gridEl.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1 });
    cards.forEach(card => observer.observe(card));
}

function filterCards() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const selectedCategory = document.getElementById('category-filter').value.trim();
    const emptyEl = document.getElementById('browse-empty');
    const gridEl = document.getElementById('freelancer-grid');

    let filtered = allFreelancers;

    // Filter by category if selected
    if (selectedCategory) {
        filtered = filtered.filter(f => (f.category || 'Uncategorized') === selectedCategory);
    }

    // Filter by search query if provided
    if (query) {
        filtered = filtered.filter(f =>
            (f.skills || '').toLowerCase().includes(query) ||
            (f.category || '').toLowerCase().includes(query) ||
            (f.bio || '').toLowerCase().includes(query) ||
            (f.email || '').toLowerCase().includes(query)
        );
    }

    if (filtered.length === 0) {
        gridEl.style.display = 'none';
        emptyEl.style.display = 'flex';
        emptyEl.querySelector('h3').textContent = 'No freelancers found';
        let message = 'No freelancers match your filters. ';
        if (query) message += `Try a different search term.`;
        if (selectedCategory) message += `Try a different category.`;
        emptyEl.querySelector('p').textContent = message;
    } else {
        emptyEl.style.display = 'none';
        gridEl.style.display = 'grid';
        renderGrid(filtered);
    }
}

function escHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(String(text)));
    return div.innerHTML;
}
