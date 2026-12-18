// Client-side pagination for the regular blog cards.
// The featured/pinned card is outside .blog-list, so it persists across pages.
// Uses hash routing (#page-2) so links are shareable.
(function () {
  const POSTS_PER_PAGE = 6;
  const list = document.getElementById('blog-list');
  const paginationEl = document.getElementById('pagination');
  if (!list || !paginationEl) return;

  const cards = Array.from(list.querySelectorAll('.blog-card'));
  const totalPages = Math.ceil(cards.length / POSTS_PER_PAGE);

  if (totalPages <= 1) {
    paginationEl.style.display = 'none';
    return;
  }

  function getCurrentPage() {
    const match = window.location.hash.match(/page-(\d+)/);
    const page = match ? parseInt(match[1], 10) : 1;
    if (isNaN(page) || page < 1) return 1;
    if (page > totalPages) return totalPages;
    return page;
  }

  function showPage(page) {
    const start = (page - 1) * POSTS_PER_PAGE;
    const end = start + POSTS_PER_PAGE;
    cards.forEach((card, i) => {
      card.style.display = (i >= start && i < end) ? '' : 'none';
    });
    renderPagination(page);
  }

  function renderPagination(currentPage) {
    const firstPost = (currentPage - 1) * POSTS_PER_PAGE + 1;
    const lastPost = Math.min(currentPage * POSTS_PER_PAGE, cards.length);

    let html = '<div class="pagination-info">Showing ' + firstPost + '&ndash;' + lastPost + ' of ' + cards.length + ' posts</div>';

    // Prev
    const prevDisabled = currentPage === 1 ? 'disabled aria-disabled="true"' : '';
    const prevHref = currentPage === 1 ? '#' : '#page-' + (currentPage - 1);
    html += '<a href="' + prevHref + '" class="page-btn" ' + prevDisabled + ' aria-label="Previous page">' +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
      'Prev</a>';

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
      const active = i === currentPage ? ' active' : '';
      const ariaCurrent = i === currentPage ? ' aria-current="page"' : '';
      html += '<a href="#page-' + i + '" class="page-btn' + active + '"' + ariaCurrent + '>' + i + '</a>';
    }

    // Next
    const nextDisabled = currentPage === totalPages ? 'disabled aria-disabled="true"' : '';
    const nextHref = currentPage === totalPages ? '#' : '#page-' + (currentPage + 1);
    html += '<a href="' + nextHref + '" class="page-btn" ' + nextDisabled + ' aria-label="Next page">' +
      'Next' +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
      '</a>';

    paginationEl.innerHTML = html;

    paginationEl.querySelectorAll('.page-btn[disabled]').forEach(btn => {
      btn.addEventListener('click', e => e.preventDefault());
    });
  }

  let isInitialLoad = true;
  function handleHashChange() {
    showPage(getCurrentPage());
    if (!isInitialLoad) {
      const listTop = list.getBoundingClientRect().top + window.pageYOffset - 20;
      window.scrollTo({ top: listTop, behavior: 'smooth' });
    }
    isInitialLoad = false;
  }

  window.addEventListener('hashchange', handleHashChange);
  handleHashChange();
})();
