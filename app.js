// ClipNote — Clipboard Snippet Manager
let snippets = JSON.parse(localStorage.getItem('clipnote') || '[]');
let activeTag = 'all';

function addSnippet() {
    const content = document.getElementById('content').value.trim();
    if (!content) return;
    const title = document.getElementById('title').value.trim() || content.slice(0, 40);
    const lang = document.getElementById('lang').value;
    snippets.unshift({id: Date.now(), title, content, lang, starred: false, created: new Date().toISOString()});
    save(); render();
    document.getElementById('content').value = '';
    document.getElementById('title').value = '';
}

function deleteSnippet(id) { snippets = snippets.filter(s => s.id !== id); save(); render(); }
function toggleStar(id) { const s = snippets.find(s => s.id === id); if (s) s.starred = !s.starred; save(); render(); }
function copySnippet(id) {
    const s = snippets.find(s => s.id === id);
    if (s) navigator.clipboard.writeText(s.content);
}

function setTag(tag) {
    activeTag = tag;
    document.querySelectorAll('.tag-btn').forEach(b => b.classList.toggle('active', b.dataset.tag === tag));
    render();
}

function save() { localStorage.setItem('clipnote', JSON.stringify(snippets)); }

function render() {
    const query = document.getElementById('search').value.toLowerCase();
    let filtered = snippets;
    if (activeTag === 'starred') filtered = filtered.filter(s => s.starred);
    if (query) filtered = filtered.filter(s => `${s.title} ${s.content} ${s.lang}`.toLowerCase().includes(query));

    document.getElementById('snippets').innerHTML = filtered.map(s => {
        const date = new Date(s.created).toLocaleDateString();
        return `<div class="snippet">
            <div class="snippet-header">
                <span class="snippet-title">${esc(s.title)}</span>
                <span class="snippet-lang">${s.lang}</span>
                <div class="snippet-actions">
                    <button onclick="toggleStar(${s.id})" title="Star">${s.starred ? '⭐' : '☆'}</button>
                    <button onclick="copySnippet(${s.id})" title="Copy">📋</button>
                    <button onclick="deleteSnippet(${s.id})" title="Delete">✕</button>
                </div>
            </div>
            <div class="snippet-code">${esc(s.content)}</div>
            <div class="snippet-meta">${date} · ${s.content.split('\n').length} lines · ${s.content.length} chars</div>
        </div>`;
    }).join('') || '<div style="text-align:center;padding:32px;color:var(--text3)">No snippets yet</div>';
}

function exportAll() {
    const data = JSON.stringify(snippets, null, 2);
    const blob = new Blob([data], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'clipnote-export.json'; a.click();
}

function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
document.addEventListener('DOMContentLoaded', render);
document.getElementById('content').addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') addSnippet(); });
