const API_URL = './jobs.json';

const container = document.getElementById('jobContainer');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortBy = document.getElementById('sortBy');
const resetBtn = document.getElementById('resetBtn');
const jobCount = document.getElementById('jobCount');

let jobs = [];
let filteredJobs = [];

function mapRemoteToJob(item) {
  return {
    nama: item.nama || item.title || item.name || 'Lowongan',
    kategori: item.kategori || item.category || 'Umum',
    perusahaan: item.perusahaan || item.company || 'N/A',
    lokasi: item.lokasi || item.location || 'N/A',
    tipe: item.tipe || item.type || 'Full-time',
    gaji: item.gaji || item.salary || 'N/A',
    deskripsi: item.deskripsi || item.description || '',
    requirement: item.requirement || []
  };
}

async function loadJobs() {
  try {
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error('Network response not ok');
    const data = await res.json();
    if(Array.isArray(data) && data.length){
      jobs = data.map(mapRemoteToJob);
    } else if (Array.isArray(data.jobs)){
      jobs = data.jobs.map(mapRemoteToJob);
    } else {
      throw new Error('Unexpected data format');
    }
  } catch(err){
    console.warn('Gagal mengambil dari API, menggunakan fallback lokal.', err);
    jobs = [
      {nama:"Frontend Developer", kategori:"Teknologi Informasi", perusahaan:"PT Tech", lokasi:"Jakarta", tipe:"Full-time", gaji:"Rp 8.000.000 - Rp 12.000.000", deskripsi:"Mengembangkan tampilan website yang responsif dan interaktif.", requirement:["HTML/CSS/JavaScript", "React"]},
      {nama:"Guru Matematika", kategori:"Pendidikan", perusahaan:"SMA Negeri", lokasi:"Jakarta", tipe:"Full-time", gaji:"Rp 4.500.000 - Rp 7.000.000", deskripsi:"Mengajar siswa dalam mata pelajaran matematika.", requirement:["S1 Pendidikan", "Sertifikat"]}
    ];
  }
  
  populateCategories();
  applyFilters();
}

function populateCategories() {
  const categories = [...new Set(jobs.map(j => j.kategori))];
  const options = categoryFilter.querySelectorAll('option');
  
  // Keep the first option (Semua Kategori)
  const existingOptions = Array.from(options).slice(1);
  existingOptions.forEach(opt => opt.remove());
  
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = `📂 ${cat}`;
    categoryFilter.appendChild(option);
  });
}

function applyFilters() {
  // Filter by search
  let result = jobs.filter(job => {
    const searchTerm = searchInput.value.toLowerCase();
    return job.nama.toLowerCase().includes(searchTerm) ||
           job.deskripsi.toLowerCase().includes(searchTerm) ||
           job.perusahaan.toLowerCase().includes(searchTerm);
  });

  // Filter by category
  const selectedCategory = categoryFilter.value;
  if(selectedCategory) {
    result = result.filter(job => job.kategori === selectedCategory);
  }

  // Sort
  const sortValue = sortBy.value;
  if(sortValue === 'nama') {
    result.sort((a, b) => a.nama.localeCompare(b.nama));
  } else if(sortValue === 'gaji-asc') {
    result.sort((a, b) => extractSalary(a.gaji) - extractSalary(b.gaji));
  } else if(sortValue === 'gaji-desc') {
    result.sort((a, b) => extractSalary(b.gaji) - extractSalary(a.gaji));
  }

  filteredJobs = result;
  renderJobs();
  updateJobCount();
}

function extractSalary(salaryStr) {
  const numbers = salaryStr.match(/\d+/g);
  if(numbers && numbers.length > 0) {
    return parseInt(numbers[0]);
  }
  return 0;
}

function renderJobs(){
  container.innerHTML = '';
  
  if(filteredJobs.length === 0) {
    container.innerHTML = '<div class="no-results">😔 Tidak ada lowongan yang sesuai</div>';
    return;
  }

  filteredJobs.forEach((job, index) => {
    const actualIndex = jobs.indexOf(job);
    const card = document.createElement('div');
    card.className = 'job-card';
    card.innerHTML = `
      <div class="job-card-top">
        <h2>${job.nama}</h2>
        <span class="job-category">${job.kategori}</span>
      </div>
      <div class="job-card-meta">
        <p class="company">🏢 ${job.perusahaan}</p>
        <p class="location">📍 ${job.lokasi}</p>
      </div>
      <div class="job-card-bottom">
        <div class="salary">💰 ${job.gaji}</div>
        <span class="job-type">${job.tipe}</span>
      </div>
      <p class="deskripsi">${job.deskripsi.substring(0, 100)}...</p>
      <button class="btn" data-index="${actualIndex}">Lihat Detail →</button>
    `;
    const btn = card.querySelector('button');
    btn.addEventListener('click', () => lihatDetail(actualIndex));
    container.appendChild(card);
  });
}

function lihatDetail(index){
  const job = jobs[index];
  document.getElementById('detailNama').innerText = job.nama;
  document.getElementById('detailPerusahaan').innerText = job.perusahaan;
  document.getElementById('detailLokasi').innerText = job.lokasi;
  document.getElementById('detailGaji').innerText = job.gaji;
  document.getElementById('detailTipe').innerText = job.tipe;
  document.getElementById('detailKategoriTag').innerText = `📂 ${job.kategori}`;
  document.getElementById('detailTipeTag').innerText = `📋 ${job.tipe}`;
  document.getElementById('detailDeskripsi').innerText = job.deskripsi;
  
  const requirementList = document.getElementById('detailRequirement');
  requirementList.innerHTML = '';
  if(job.requirement && job.requirement.length > 0) {
    job.requirement.forEach(req => {
      const li = document.createElement('li');
      li.innerText = req;
      requirementList.appendChild(li);
    });
  }
  
  document.getElementById('detailModal').style.display = 'block';
}

function tutupModal(){
  document.getElementById('detailModal').style.display = 'none';
}

function updateJobCount() {
  jobCount.textContent = `Menampilkan ${filteredJobs.length} dari ${jobs.length} lowongan`;
}

// Event Listeners
searchInput.addEventListener('input', applyFilters);
categoryFilter.addEventListener('change', applyFilters);
sortBy.addEventListener('change', applyFilters);
resetBtn.addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = '';
  sortBy.value = 'nama';
  applyFilters();
});

window.onclick = function(event){
  const modal = document.getElementById('detailModal');
  if(event.target == modal){
    modal.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', loadJobs);
