const API_KEY = '47001049-aa398f018184000779ca0c845';
const BASE_URL = 'https://pixabay.com/api/';

const galleryEl = document.getElementById('gallery');
const loadMoreBtn = document.getElementById('loadMoreBtn');

const PER_PAGE = 12;

// Відновлення сторінки з localStorage
let currentPage = Number(localStorage.getItem('page')) || 1;

class PixabayService {
  constructor() {
    this.page = currentPage;
  }

  async fetchEditorsChoice() {
    const params = new URLSearchParams({
      key: API_KEY,
      editors_choice: true,
      image_type: 'photo',
      orientation: 'horizontal',
      safesearch: true,
      per_page: PER_PAGE,
      page: this.page,
    });

    const response = await fetch(`${BASE_URL}?${params}`);
    if (!response.ok) {
      throw new Error('Помилка запиту до Pixabay');
    }

    return response.json();
  }

  incrementPage() {
    this.page += 1;
    localStorage.setItem('page', this.page);
  }
}

const pixabayService = new PixabayService();

function createGalleryMarkup(images) {
  return images
    .map(
      img => `
      <li>
        <img src="${img.webformatURL}" alt="${img.tags}" loading="lazy" />
      </li>
    `
    )
    .join('');
}

async function loadImages() {
  try {
    const data = await pixabayService.fetchEditorsChoice();

    if (data.hits.length === 0) {
      loadMoreBtn.disabled = true;
      loadMoreBtn.textContent = 'Більше зображень немає';
      return;
    }

    galleryEl.insertAdjacentHTML(
      'beforeend',
      createGalleryMarkup(data.hits)
    );

    pixabayService.incrementPage();
  } catch (error) {
    console.error(error);
  }
}

// Початкове завантаження (з урахуванням збереженої сторінки)
(async function init() {
  for (let i = 1; i < currentPage; i += 1) {
    await loadImages();
  }
})();

loadMoreBtn.addEventListener('click', loadImages);
