/* ═══════════════════════════════════════════════════
   FrameHire — freelancer-profile.js
   Public freelancer profile page — loads and displays
   a freelancer's profile by id from URL param
   ═══════════════════════════════════════════════════ */

(function profilePageInit() {
    const token = localStorage.getItem('token');

    // Auth guard
    if (!token) {
        window.location.href = 'Mainpage.html';
        return;
    }

    // Get profile ID from URL
    const params = new URLSearchParams(window.location.search);
    const profileId = params.get('id');

    if (!profileId) {
        showError('Invalid Profile', 'No freelancer ID was provided in the URL.');
        return;
    }

    loadProfile(profileId);
})();

async function loadProfile(profileId) {
    const loadingEl = document.getElementById('fp-loading');
    const contentEl = document.getElementById('fp-content');

    try {
        const profile = await fetchFreelancerProfile(profileId);

        loadingEl.style.display = 'none';
        contentEl.style.display = 'block';

        renderProfile(profile);

    } catch (err) {
        console.error('Profile load error:', err);
        loadingEl.style.display = 'none';
        showError('Profile Not Found', err.message || 'This freelancer profile doesn\'t exist or has been removed.');
    }
}

function renderProfile(profile) {
    // ── Avatar ──
    // Use first two characters of skills or "FL" as initials
    var initials = 'FL';
    if (profile.skills) {
        var skillWords = profile.skills.split(',')[0].trim().split(' ');
        if (skillWords.length >= 2) {
            initials = (skillWords[0][0] + skillWords[1][0]).toUpperCase();
        } else if (skillWords[0].length >= 2) {
            initials = skillWords[0].substring(0, 2).toUpperCase();
        }
    }
    var avatarEl = document.getElementById('fp-avatar');
    if (avatarEl) avatarEl.textContent = initials;

    // ── Name ──
    var nameEl = document.getElementById('fp-name');
    if (nameEl) {
        // Create a friendly name from skills
        var primarySkill = profile.skills ? profile.skills.split(',')[0].trim() : 'Freelancer';
        nameEl.textContent = primarySkill + ' Expert';
    }

    // ── Bio ──
    var bioEl = document.getElementById('fp-bio');
    if (bioEl) bioEl.textContent = profile.bio || 'No bio provided.';

    // ── Availability ──
    var availEl = document.getElementById('fp-availability');
    if (availEl) {
        if (profile.is_available) {
            availEl.textContent = '⚡ Available for Hire';
            availEl.className = 'dash-badge';
        } else {
            availEl.textContent = '⏸ Currently Unavailable';
            availEl.className = 'dash-badge';
            availEl.style.background = 'rgba(148, 163, 184, 0.15)';
            availEl.style.border = '1px solid var(--clr-border)';
            availEl.style.color = 'var(--clr-text-dim)';
        }
    }

    // ── Experience ──
    var expEl = document.getElementById('fp-experience');
    if (expEl) {
        var yrs = profile.experience_years;
        expEl.textContent = (yrs !== undefined && yrs !== null)
            ? yrs + ' yr' + (yrs !== 1 ? 's' : '')
            : '—';
    }

    // ── Category ──
    var categoryEl = document.getElementById('fp-category');
    if (categoryEl) {
        categoryEl.textContent = profile.category || '—';
    }

    // ── Price ──
    var priceEl = document.getElementById('fp-price');
    if (priceEl) {
        priceEl.textContent = profile.price_per_project
            ? '₹' + profile.price_per_project.toLocaleString('en-IN')
            : 'Not set';
    }

    // ── Skills ──
    var skills = profile.skills
        ? profile.skills.split(',').map(function (s) { return s.trim(); }).filter(Boolean)
        : [];

    var skillsCountEl = document.getElementById('fp-skills-count');
    if (skillsCountEl) skillsCountEl.textContent = skills.length;

    var skillsEl = document.getElementById('fp-skills');
    if (skillsEl) {
        if (skills.length > 0) {
            skillsEl.innerHTML = skills.map(function (s) {
                return '<span class="skill-tag">' + escapeHtml(s) + '</span>';
            }).join('');
        } else {
            skillsEl.innerHTML = '<p class="empty-state">No skills listed.</p>';
        }
    }

    // ── Portfolio ──
    var portfolioEl = document.getElementById('fp-portfolio');
    if (portfolioEl) {
        if (profile.portfolio_link) {
            var links = profile.portfolio_link.split(',').map(function (l) { return l.trim(); }).filter(Boolean);
            if (links.length > 0) {
                var html = '<div class="portfolio-links">';
                html += links.map(function (link) {
                    var href = link.startsWith('http') ? link : 'https://' + link;
                    return '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer" class="portfolio-link">'
                        + '🔗 ' + escapeHtml(getDomain(link))
                        + '</a>';
                }).join('');
                html += '</div>';
                portfolioEl.innerHTML = html;
            } else {
                portfolioEl.innerHTML = '<p class="empty-state">No portfolio link provided.</p>';
            }
        } else {
            portfolioEl.innerHTML = '<p class="empty-state">No portfolio link provided.</p>';
        }
    }

    // ── Update page title ──
    var primarySkill = profile.skills ? profile.skills.split(',')[0].trim() : 'Freelancer';
    document.title = 'FrameHire — ' + primarySkill + ' Expert Profile';
}

function showError(title, message) {
    var errorEl = document.getElementById('fp-error');
    var loadingEl = document.getElementById('fp-loading');
    var contentEl = document.getElementById('fp-content');

    if (loadingEl) loadingEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'none';
    if (errorEl) {
        errorEl.style.display = 'flex';
        var titleEl = document.getElementById('fp-error-title');
        var msgEl = document.getElementById('fp-error-msg');
        if (titleEl) titleEl.textContent = title;
        if (msgEl) msgEl.textContent = message;
    }
}

function getDomain(url) {
    try {
        return new URL(url.startsWith('http') ? url : 'https://' + url).hostname;
    } catch (e) {
        return url;
    }
}

function escapeHtml(text) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(String(text)));
    return div.innerHTML;
}
