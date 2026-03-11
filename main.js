document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const pinButton = document.getElementById('pinButton');
  const pinnedKeywordsContainer = document.getElementById('pinnedKeywords');
  const newsResults = document.getElementById('newsResults');

  const NEWS_API_KEY = 'YOUR_NEWS_API_KEY'; // <-- IMPORTANT: Replace with your API key

  let pinnedKeywords = JSON.parse(localStorage.getItem('pinnedKeywords')) || [];

  const displayPinnedKeywords = () => {
    pinnedKeywordsContainer.innerHTML = '';
    pinnedKeywords.forEach(keyword => {
      const keywordPill = document.createElement('span');
      keywordPill.className = 'keyword-pill';
      keywordPill.textContent = keyword;
      keywordPill.addEventListener('click', () => {
        pinnedKeywords = pinnedKeywords.filter(k => k !== keyword);
        localStorage.setItem('pinnedKeywords', JSON.stringify(pinnedKeywords));
        displayPinnedKeywords();
        fetchAllNews();
      });
      pinnedKeywordsContainer.appendChild(keywordPill);
    });
  };

  const fetchNewsForKeyword = async (keyword) => {
    if (NEWS_API_KEY === 'YOUR_NEWS_API_KEY') {
      return Promise.reject('Please replace "YOUR_NEWS_API_KEY" with your actual NewsAPI.org API key.');
    }

    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&apiKey=${NEWS_API_KEY}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.articles;
    } catch (error) {
      console.error(`Error fetching news for ${keyword}:`, error);
      return []; // Return empty array on error
    }
  };

  const displayNews = (articles) => {
    newsResults.innerHTML = '';
    if (articles.length === 0) {
      if (NEWS_API_KEY === 'YOUR_NEWS_API_KEY') {
        newsResults.innerHTML = '<p style="color: red;">Please add your NewsAPI.org API key in main.js to fetch news.</p>';
      } else {
        newsResults.innerHTML = '<p>No news to display. Pin a keyword to get started!</p>';
      }
      return;
    }

    articles.forEach(article => {
      const articleElement = document.createElement('div');
      articleElement.className = 'news-article';
      articleElement.innerHTML = `
        <h3><a href="${article.url}" target="_blank">${article.title}</a></h3>
        <p>${article.description || 'No description available.'}</p>
      `;
      newsResults.appendChild(articleElement);
    });
  };

  const fetchAllNews = async () => {
    newsResults.innerHTML = '<p>Loading news...</p>';
    let allArticles = [];
    try {
      for (const keyword of pinnedKeywords) {
        const articles = await fetchNewsForKeyword(keyword);
        allArticles = allArticles.concat(articles);
      }
      displayNews(allArticles);
    } catch (error) {
      newsResults.innerHTML = `<p style="color: red;">Error: ${error}</p>`;
    }
  };

  searchInput.addEventListener('input', () => {
    pinButton.style.display = searchInput.value.trim() !== '' ? 'inline-block' : 'none';
  });

  pinButton.addEventListener('click', () => {
    const keyword = searchInput.value.trim();
    if (keyword && !pinnedKeywords.includes(keyword)) {
      pinnedKeywords.push(keyword);
      localStorage.setItem('pinnedKeywords', JSON.stringify(pinnedKeywords));
      searchInput.value = '';
      pinButton.style.display = 'none';
      displayPinnedKeywords();
      fetchAllNews();
    }
  });

  // Initial load
  displayPinnedKeywords();
  fetchAllNews();
});