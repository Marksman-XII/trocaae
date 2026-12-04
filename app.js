const properties = [
  { id: 1, name: "Casa com jardim e luz natural", type: "Casa", city: "Campinas", neighborhood: "Cambuí", price: 780000, area: 168, areaLand: 250, areaBuilt: 168, iptuAnnual: 2400, beds: 3, parking: 2, amenities: ["churrasqueira", "ar-condicionado", "quintal", "pet-friendly"], trade: "Aceita volta em dinheiro", tradeType: "money", photo: "photo-1", owner: "Marina A.", advertiserRole: "owner", description: "Casa iluminada, com jardim, três quartos e espaço para receber a família.", wantedDescription: "Procuro apartamento confortável em São Paulo ou Campinas, com boa localização.", desired: "Apartamento em São Paulo ou Campinas", desiredType: "Apartamento", desiredRegion: "São Paulo, Campinas", desiredMin: 500000, desiredMax: 900000 },
  { id: 2, name: "Apartamento perto de tudo", type: "Apartamento", city: "São Paulo", neighborhood: "Pinheiros", price: 640000, area: 92, areaLand: 0, areaBuilt: 92, iptuAnnual: 1800, beds: 2, parking: 1, amenities: ["ar-condicionado", "varanda", "elevador", "portaria-24h"], trade: "Prefere troca equivalente", tradeType: "equal", photo: "photo-2", owner: "João P.", advertiserRole: "broker", description: "Apartamento de dois quartos, com varanda e uma vaga, perto de serviços e transporte.", wantedDescription: "Busco casa com quintal na zona oeste de São Paulo.", desired: "Casa com quintal na zona oeste", desiredType: "Casa", desiredRegion: "São Paulo", desiredMin: 600000, desiredMax: 1000000 },
  { id: 3, name: "Casa ampla em rua tranquila", type: "Casa", city: "Curitiba", neighborhood: "Juvevê", price: 920000, area: 210, areaLand: 320, areaBuilt: 210, iptuAnnual: 3100, beds: 4, parking: 2, amenities: ["churrasqueira", "condominio-fechado", "quintal", "portaria-24h"], trade: "Aceita outro imóvel", tradeType: "property", photo: "photo-3", owner: "Camila R.", advertiserRole: "owner", description: "Casa espaçosa em rua residencial tranquila, com quatro quartos e duas vagas.", wantedDescription: "Tenho interesse em apartamento menor ou terreno em Curitiba.", desired: "Apartamento menor ou terreno", desiredType: "Apartamento", desiredRegion: "Curitiba", desiredMin: 450000, desiredMax: 800000 },
  { id: 4, name: "Apartamento com varanda", type: "Apartamento", city: "Campinas", neighborhood: "Taquaral", price: 495000, area: 76, areaLand: 0, areaBuilt: 76, iptuAnnual: 1400, beds: 2, parking: 1, amenities: ["piscina", "churrasqueira", "elevador", "academia", "portaria-24h"], trade: "Aceita volta em dinheiro", tradeType: "money", photo: "photo-4", owner: "Rafael M.", advertiserRole: "owner", description: "Apartamento prático com varanda, dois quartos e uma vaga no Taquaral.", wantedDescription: "Procuro casa ou terreno em Campinas, com possibilidade de volta.", desired: "Casa ou terreno em Campinas", desiredType: "Casa", desiredRegion: "Campinas", desiredMin: 450000, desiredMax: 800000 },
  { id: 5, name: "Refúgio com vista para o verde", type: "Casa", city: "Atibaia", neighborhood: "Jardim Paulista", price: 1150000, area: 245, areaLand: 480, areaBuilt: 245, iptuAnnual: 4200, beds: 4, parking: 3, amenities: ["piscina", "churrasqueira", "ar-condicionado", "quintal", "condominio-fechado", "portaria-24h"], trade: "Prefere troca equivalente", tradeType: "equal", photo: "photo-5", owner: "Ana L.", advertiserRole: "owner", description: "Casa ampla com vista para o verde, quatro quartos e espaço para a família.", wantedDescription: "Procuro apartamento em São Paulo com valor semelhante.", desired: "Apartamento em São Paulo", desiredType: "Apartamento", desiredRegion: "São Paulo", desiredMin: 700000, desiredMax: 1200000 },
  { id: 6, name: "Espaço comercial versátil", type: "Comercial", city: "São Paulo", neighborhood: "Vila Madalena", price: 530000, area: 105, areaLand: 0, areaBuilt: 105, iptuAnnual: 2600, beds: 0, parking: 2, amenities: ["ar-condicionado", "condominio-fechado", "elevador", "portaria-24h"], trade: "Aceita outro imóvel", tradeType: "property", photo: "photo-6", owner: "Pedro S.", advertiserRole: "broker", description: "Espaço comercial versátil, com 105 m² e duas vagas, em região movimentada.", wantedDescription: "Aceito apartamento residencial na zona oeste como parte da negociação.", desired: "Imóvel residencial na zona oeste", desiredType: "Apartamento", desiredRegion: "São Paulo", desiredMin: 400000, desiredMax: 700000 }
];

const MIN_MATCH_SCORE = 60;
const NEAR_PRICE_TOLERANCE = 0.15;
const FEATURE_LABELS = {
  piscina: "Piscina",
  churrasqueira: "Churrasqueira",
  "ar-condicionado": "Ar-condicionado",
  "condominio-fechado": "Condomínio fechado",
  elevador: "Elevador",
  varanda: "Varanda",
  quintal: "Quintal",
  "salao-festas": "Salão de festas",
  academia: "Academia",
  "portaria-24h": "Portaria 24h",
  playground: "Playground",
  "pet-friendly": "Pet friendly"
};
const AMENITY_OPTIONS = Object.entries(FEATURE_LABELS);

const state = {
  page: "home",
  interests: new Set(),
  pending: [
    { id: "p1", name: "Sobrado com área gourmet", location: "Sorocaba · Campolim", owner: "Fernanda M." },
    { id: "p2", name: "Terreno em condomínio", location: "Indaiatuba · Helvétia", owner: "Lucas T." }
  ],
  userProperties: [],
  matchesProfile: null,
  ownProperties: new Set()
};

const grid = document.querySelector("#listing-grid");
const modalBackdrop = document.querySelector("#modal-backdrop");
const modalContent = document.querySelector("#modal-content");
let toastTimer;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatPrice(value) {
  return value >= 1000000
    ? `R$ ${(value / 1000000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} mi`
    : `R$ ${Math.round(value / 1000)} mil`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function normalizeText(value) {
  return String(value || "").trim().toLocaleLowerCase("pt-BR")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function requestedRegions(value) {
  return normalizeText(value).split(/[,;|]|\bou\b/).map(region => region.trim()).filter(Boolean);
}

function scorePreference(preferences, candidate) {
  let score = 0;
  let possible = 0;
  const criteria = [];

  if (preferences.desiredType) {
    possible += 40;
    const typeMatches = preferences.desiredType === candidate.type || preferences.desiredType === "Mais de um tipo";
    if (typeMatches) score += 40;
    criteria.push({ key: "type", label: typeMatches ? "Tipo compatível" : "Outro tipo de imóvel", matched: typeMatches });
  }

  if (preferences.desiredRegion) {
    possible += 35;
    const terms = requestedRegions(preferences.desiredRegion);
    const places = [candidate.city, candidate.neighborhood].map(normalizeText).filter(Boolean);
    const exactRegion = terms.some(term => places.some(place => term === place));
    const nearRegion = !exactRegion && terms.some(term => places.some(place =>
      term.length >= 4 && place.length >= 4 && (term.includes(place) || place.includes(term))
    ));
    if (exactRegion) score += 35;
    else if (nearRegion) score += 22;
    criteria.push({
      key: "region",
      label: exactRegion ? "Na região desejada" : nearRegion ? "Região próxima" : "Fora da região informada",
      matched: exactRegion || nearRegion
    });
  }

  const min = Number(preferences.desiredMin) || 0;
  const max = Number(preferences.desiredMax) || 0;
  if (min || max) {
    possible += 25;
    const price = Number(candidate.price) || 0;
    const withinRange = (!min || price >= min) && (!max || price <= max);
    const distance = min && price < min ? (min - price) / min : max && price > max ? (price - max) / max : 0;
    const nearPrice = !withinRange && distance <= NEAR_PRICE_TOLERANCE;
    if (withinRange) score += 25;
    else if (nearPrice) score += 16;
    criteria.push({
      key: "price",
      label: withinRange ? "Dentro da faixa de valor" : nearPrice ? "Valor próximo da faixa" : "Valor fora da faixa",
      matched: withinRange || nearPrice
    });
  }

  const desiredAmenities = preferences.desiredAmenities || [];
  if (desiredAmenities.length) {
    possible += 20;
    const candidateAmenities = new Set(candidate.amenities || []);
    const matchedAmenities = desiredAmenities.filter(amenity => candidateAmenities.has(amenity));
    const featureRatio = matchedAmenities.length / desiredAmenities.length;
    score += 20 * featureRatio;
    criteria.push({
      key: "amenities",
      label: matchedAmenities.length === desiredAmenities.length
        ? "Todos os itens desejados"
        : `${matchedAmenities.length} de ${desiredAmenities.length} itens desejados`,
      matched: featureRatio >= 0.5
    });
  }

  return { score: possible ? Math.round(score / possible * 100) : 0, criteria };
}

function matchesForProfile() {
  if (!state.matchesProfile) return [];
  return properties
    .filter(property => String(property.id) !== String(state.matchesProfile.id))
    .map(property => {
      const match = scorePreference(state.matchesProfile, property);
      const reverseMatch = scorePreference(property, state.matchesProfile);
      const reciprocal = reverseMatch.score >= 70 && reverseMatch.criteria
        .filter(criterion => criterion.key === "type" || criterion.key === "region")
        .every(criterion => criterion.matched);
      return { property, ...match, reciprocal };
    })
    .filter(match => match.score >= MIN_MATCH_SCORE && match.criteria.every(criterion => criterion.key !== "type" || criterion.matched))
    .sort((a, b) => b.score - a.score || Number(b.reciprocal) - Number(a.reciprocal));
}

function visibleProperties() {
  const query = document.querySelector("#city-filter").value.trim().toLocaleLowerCase("pt-BR");
  const type = document.querySelector("#type-filter").value;
  const maxPrice = Number(document.querySelector("#price-filter").value) || Infinity;
  const trade = document.querySelector("#trade-filter").value;
  let items;
  if (state.page === "matches") items = matchesForProfile();
  else {
    items = [...properties, ...state.userProperties];
    if (state.page === "interests") items = items.filter(item => state.interests.has(item.id));
  }
  return items.filter(item => {
    const property = state.page === "matches" ? item.property : item;
    if (query && !normalizeText(`${property.city} ${property.neighborhood}`).includes(normalizeText(query))) return false;
    if (type && property.type !== type) return false;
    if (maxPrice !== Infinity && property.price > maxPrice) return false;
    if (trade && property.tradeType !== trade) return false;
    return true;
  });
}

function propertyCard(property) {
  const saved = state.interests.has(property.id);
  const ownProperty = state.ownProperties.has(String(property.id));
  const advertiserLabels = { owner: "Proprietário", broker: "Corretor(a)", agency: "Imobiliária" };
  const beds = property.beds ? `${property.beds} quartos` : property.type === "Comercial" ? "Comercial" : "Quartos não informados";
  const dimensions = [
    property.areaLand ? `Terreno ${property.areaLand} m²` : "",
    property.areaBuilt ? `Construída ${property.areaBuilt} m²` : property.area ? `${property.area} m²` : "",
    property.iptuAnnual ? `IPTU ${formatCurrency(property.iptuAnnual)}/ano` : ""
  ].filter(Boolean);
  const propertyFeatures = (property.amenities || []).slice(0, 4)
    .map(amenity => FEATURE_LABELS[amenity])
    .filter(Boolean);
  return `<article class="property-card">
    <div class="property-photo ${property.photo}" ${property.photoUrl ? `style="background-image:url('${escapeHtml(property.photoUrl)}')"` : ""}><span class="photo-tag">${escapeHtml(property.type)}</span>${ownProperty ? '<span class="own-listing-tag">Seu anúncio</span>' : `<button class="favorite ${saved ? "saved" : ""}" data-favorite="${escapeHtml(property.id)}" aria-label="${saved ? "Remover dos interesses" : "Salvar imóvel"}">${saved ? "♥" : "♡"}</button>`}</div>
    <div class="property-content">
      <div class="property-location">${escapeHtml(property.neighborhood)} <span>·</span> ${escapeHtml(property.city)}</div>
      <div class="property-publisher">Anunciado por ${escapeHtml(advertiserLabels[property.advertiserRole] || "Proprietário")} · ${escapeHtml(property.owner)}</div>
      <div class="property-title-row"><h3 class="property-title">${escapeHtml(property.name)}</h3><span class="property-price">${formatPrice(property.price)}</span></div>
      ${property.description ? `<div class="property-description"><strong>O que tem</strong><p>${escapeHtml(property.description)}</p></div>` : ""}
      ${property.wantedDescription ? `<div class="property-description wanted-description"><strong>O que busca na troca</strong><p>${escapeHtml(property.wantedDescription)}</p></div>` : ""}
      ${dimensions.length ? `<div class="property-specs">${dimensions.map(dimension => `<span><i class="spec-icon">⌂</i> ${escapeHtml(dimension)}</span>`).join("")}</div>` : ""}
      <div class="property-specs"><span><i class="spec-icon">▦</i> ${beds}</span><span><i class="spec-icon">▤</i> ${property.parking} vaga${property.parking === 1 ? "" : "s"}</span></div>
      ${propertyFeatures.length ? `<div class="property-feature-tags">${propertyFeatures.map(feature => `<span>${escapeHtml(feature)}</span>`).join("")}</div>` : ""}
      <div class="trade-note"><i></i>${escapeHtml(property.trade)}</div>
      <div class="intermediation-note"><span aria-hidden="true">ⓘ</span> Permuta com intermediação imobiliária. Taxa a combinar com a imobiliária.</div>
      ${ownProperty ? '<button class="card-action own-listing-action" disabled>Este anúncio é seu</button>' : `<button class="card-action" data-interest="${escapeHtml(property.id)}">${saved ? "Ver contato do proprietário" : "Tenho interesse em permutar"} <span aria-hidden="true">↗</span></button>`}
    </div>
  </article>`;
}

function renderListings() {
  const items = visibleProperties();
  const matchPage = state.page === "matches";
  grid.innerHTML = matchPage
    ? items.map(match => `<div class="match-result"><div class="match-result-meta"><span class="match-score">${match.score}% compatível</span><span class="match-kind ${match.reciprocal ? "mutual" : ""}">${match.reciprocal ? "Match recíproco" : "Combina com sua busca"}</span></div>${propertyCard(match.property)}<div class="match-reasons">${match.criteria.map(criterion => `<span class="${criterion.matched ? "criterion-good" : "criterion-miss"}">${escapeHtml(criterion.label)}</span>`).join("")}</div></div>`).join("")
    : items.map(propertyCard).join("");
  grid.classList.toggle("hidden", items.length === 0);
  document.querySelector("#empty-state").classList.toggle("hidden", items.length !== 0);
  document.querySelector("#results-count").textContent = matchPage
    ? `${items.length} ${items.length === 1 ? "combinação encontrada" : "combinações encontradas"}`
    : `${items.length} ${items.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}`;
  const summary = document.querySelector("#match-summary");
  summary.classList.toggle("hidden", !matchPage);
  if (matchPage) {
    summary.textContent = state.matchesProfile
      ? "Sugestões em ordem de compatibilidade: o tipo do imóvel precisa corresponder; região ou valor podem ser próximos (até 15% fora da faixa). Matches recíprocos também atendem à busca do outro proprietário."
      : "Preencha o formulário de anúncio e busca para receber sugestões compatíveis com o imóvel que você procura.";
  }
  document.querySelector("#empty-title").textContent = matchPage
    ? state.matchesProfile ? "Ainda não encontramos combinações próximas" : "Defina o que você procura"
    : "Nenhum imóvel por aqui";
  document.querySelector("#empty-description").textContent = matchPage
    ? state.matchesProfile ? "Experimente ampliar as regiões ou a faixa de valores no próximo anúncio." : "Ao anunciar um imóvel, informe tipo, regiões e faixa de valores. Vamos comparar esses critérios com os imóveis disponíveis."
    : "Tente mudar os filtros para encontrar novas possibilidades.";
  document.querySelector("#listing-title").innerHTML = state.page === "interests"
    ? 'Seus imóveis de interesse <span>✳</span>'
    : state.page === "matches" ? 'Imóveis que combinam com você <span>✳</span>'
    : state.page === "admin" ? 'Anúncios para moderação <span>✳</span>' : 'Imóveis com vontade de trocar <span>✳</span>';
  document.querySelector("#match-count").textContent = matchesForProfile().length;
}

function syncPage(page) {
  state.page = page;
  document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  document.querySelector("#market").classList.toggle("hidden", page === "admin");
  if (page === "admin") openAdmin();
  else renderListings();
  if (page !== "home") document.querySelector("#market").scrollIntoView({ behavior: "smooth", block: "start" });
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function openModal(content) {
  modalContent.innerHTML = content;
  modalBackdrop.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  modalBackdrop.querySelector(".modal-close").focus();
}

function closeModal() {
  modalBackdrop.classList.add("hidden");
  document.body.style.overflow = "";
}

function successContent(title, message) {
  return `<div class="modal-success"><div class="success-mark">✓</div><h2>${title}</h2><p>${message}</p><button class="button button-dark" data-close>Continuar <span>↗</span></button></div>`;
}

function openInterest(id) {
  const property = [...properties, ...state.userProperties].find(item => String(item.id) === String(id));
  if (!property) return;
  if (!state.interests.has(property.id)) {
    state.interests.add(property.id);
    document.querySelector("#interest-count").textContent = state.interests.size;
    renderListings();
    showToast("Interesse registrado! O contato já está disponível.");
  }
  const advertiserLabels = { owner: "Proprietário(a)", broker: "Corretor(a)", agency: "Imobiliária" };
  const amenityDetails = (property.amenities || []).map(amenity => FEATURE_LABELS[amenity]).filter(Boolean);
  openModal(`<div class="modal-eyebrow">UMA NOVA POSSIBILIDADE</div><h2>Converse com ${escapeHtml(property.owner)}</h2><p class="modal-intro">Você demonstrou interesse em <strong>${escapeHtml(property.name)}</strong>. No produto final, este contato será liberado após a conexão entre os perfis.</p><div class="contact-card"><strong>${escapeHtml(property.owner)}</strong> · ${escapeHtml(advertiserLabels[property.advertiserRole] || "Anunciante")}<br>WhatsApp: (11) 99999-0000<br>E-mail: contato@exemplo.com${property.description ? `<br><br><strong>O que tem:</strong><br>${escapeHtml(property.description)}` : ""}${property.wantedDescription ? `<br><br><strong>O que busca:</strong><br>${escapeHtml(property.wantedDescription)}` : `<br><br><span>Busca: ${escapeHtml(property.desired)}</span>`}${amenityDetails.length ? `<br><br><strong>Características:</strong><br>${escapeHtml(amenityDetails.join(", "))}` : ""}${property.iptuAnnual ? `<br><br><strong>IPTU anual:</strong> ${formatPrice(property.iptuAnnual)}` : ""}<br><br><strong>Intermediação imobiliária:</strong> taxa e condições combinadas com a imobiliária responsável.</div><button class="button button-dark" data-contact>Iniciar conversa <span>↗</span></button>`);
}

function advertiserFields(roleSelectId) {
  return `  <label class="form-field full">Quem está anunciando?
    <select name="advertiserRole" id="${roleSelectId}" required><option value="owner">Sou proprietário(a)</option><option value="broker">Sou corretor(a)</option><option value="agency">Sou uma imobiliária</option></select>
    </label>
  <label class="form-field" data-advertiser-field="person">Nome completo<input name="owner" required placeholder="Seu nome"></label>
  <label class="form-field" data-advertiser-field="person">CPF<input name="document" required placeholder="000.000.000-00"></label>
  <label class="form-field hidden" data-advertiser-field="agency">Nome da imobiliária<input name="company" placeholder="Razão social ou nome fantasia"></label>
  <label class="form-field hidden" data-advertiser-field="agency">CNPJ<input name="companyDocument" placeholder="00.000.000/0000-00"></label>
  <label class="form-field hidden" data-advertiser-field="creci">CRECI<input name="creci" placeholder="Número do CRECI"></label>`;
}

function bindAdvertiserFields(selectId) {
  const select = document.querySelector(`#${selectId}`);
  if (!select) return;
  const update = () => {
  const agency = select.value === "agency";
  const needsCreci = select.value === "broker" || agency;
  document.querySelectorAll("[data-advertiser-field='person']").forEach(field => {
    field.classList.toggle("hidden", agency);
    field.querySelectorAll("input").forEach(input => { input.required = !agency; });
  });
  document.querySelectorAll("[data-advertiser-field='agency']").forEach(field => {
    field.classList.toggle("hidden", !agency);
    field.querySelectorAll("input").forEach(input => { input.required = agency; });
  });
  document.querySelectorAll("[data-advertiser-field='creci']").forEach(field => {
    field.classList.toggle("hidden", !needsCreci);
    field.querySelectorAll("input").forEach(input => { input.required = needsCreci; });
  });
  };
  select.addEventListener("change", update);
  update();
}

function amenityChoices(name, selected = []) {
  const selectedAmenities = new Set(selected);
  return AMENITY_OPTIONS.map(([value, label]) => `<label class="amenity-option"><input type="checkbox" name="${name}" value="${value}" ${selectedAmenities.has(value) ? "checked" : ""}><span>${escapeHtml(label)}</span></label>`).join("");
}

function updateAnnouncementWizard(form, step) {
  const steps = [...form.querySelectorAll("[data-wizard-step]")];
  const activeStep = Math.min(Math.max(step, 1), steps.length);
  form.dataset.currentStep = activeStep;
  steps.forEach(section => section.classList.toggle("hidden", Number(section.dataset.wizardStep) !== activeStep));
  modalContent.querySelectorAll("[data-wizard-indicator]").forEach(indicator => {
    const indicatorStep = Number(indicator.dataset.wizardIndicator);
    indicator.classList.toggle("current", indicatorStep === activeStep);
    indicator.classList.toggle("complete", indicatorStep < activeStep);
    indicator.setAttribute("aria-current", indicatorStep === activeStep ? "step" : "false");
  });
  modalContent.querySelector("[data-wizard-progress]").style.width = `${activeStep / steps.length * 100}%`;
  modalContent.querySelector("[data-wizard-position]").textContent = `Etapa ${activeStep} de ${steps.length}`;
  form.querySelector("[data-wizard-back]").classList.toggle("hidden", activeStep === 1);
  form.querySelector("[data-wizard-next]").classList.toggle("hidden", activeStep === steps.length);
  form.querySelector("[data-wizard-submit]").classList.toggle("hidden", activeStep !== steps.length);
  if (activeStep === steps.length) renderAnnouncementReview(form);
}

function validateAnnouncementStep(form, step) {
  const section = form.querySelector(`[data-wizard-step="${step}"]`);
  if (step === 2) {
    const land = section.querySelector('[name="areaLand"]');
    const built = section.querySelector('[name="areaBuilt"]');
    const hasArea = Number(land.value) > 0 || Number(built.value) > 0;
    built.setCustomValidity(hasArea ? "" : "Informe a área do terreno ou a área construída.");
    if (!hasArea) {
      built.reportValidity();
      return false;
    }
  }
  if (step === 4) {
    const min = Number(section.querySelector('[name="desiredMin"]').value) || 0;
    const maxField = section.querySelector('[name="desiredMax"]');
    const max = Number(maxField.value) || 0;
    maxField.setCustomValidity(min && max && min > max ? "O valor máximo precisa ser igual ou maior que o mínimo." : "");
    if (!maxField.checkValidity()) {
      maxField.reportValidity();
      return false;
    }
  }
  const invalidField = [...section.querySelectorAll("input,select,textarea")]
    .find(field => field.required && !field.checkValidity());
  if (invalidField) {
    invalidField.reportValidity();
    return false;
  }
  return true;
}

function renderAnnouncementReview(form) {
  const data = new FormData(form);
  const advertiserLabels = { owner: "Proprietário(a)", broker: "Corretor(a)", agency: "Imobiliária" };
  const advertiserRole = data.get("advertiserRole");
  const advertiser = advertiserRole === "agency" ? data.get("company") : data.get("owner");
  const advertiserDocument = advertiserRole === "agency" ? data.get("companyDocument") : data.get("document");
  const checkedFeatures = data.getAll("amenities").map(value => FEATURE_LABELS[value]).filter(Boolean);
  const fieldValue = name => escapeHtml(data.get(name) || "Não informado");
  const landArea = Number(data.get("areaLand")) || 0;
  const builtArea = Number(data.get("areaBuilt")) || 0;
  const photoCount = form.querySelector('[name="photos"]').files.length;
  const review = form.querySelector("[data-review-summary]");
  review.innerHTML = `
    <div class="review-card"><span>QUEM ANUNCIA</span><strong>${escapeHtml(advertiserLabels[advertiserRole])} · ${escapeHtml(advertiser || "")}</strong><p>${escapeHtml(advertiserDocument || "")}${data.get("creci") ? ` · CRECI ${escapeHtml(data.get("creci"))}` : ""}<br>${fieldValue("contact")}</p></div>
    <div class="review-card"><span>IMÓVEL OFERECIDO</span><strong>${fieldValue("type")} em ${fieldValue("neighborhood")} · ${fieldValue("city")}</strong><p>${fieldValue("description")}</p><small>Valor estimado: ${formatPrice(Number(data.get("price")) || 0)} · Terreno: ${landArea ? `${landArea} m²` : "não informado"} · Construída: ${builtArea ? `${builtArea} m²` : "não informado"} · IPTU: ${Number(data.get("iptuAnnual")) ? `${formatCurrency(data.get("iptuAnnual"))} por ano` : "não informado"}</small></div>
    <div class="review-card"><span>O QUE BUSCA</span><strong>${fieldValue("desiredType")} em ${fieldValue("desiredRegion")}</strong><p>${fieldValue("wantedDescription")}</p><small>Faixa de valor: ${Number(data.get("desiredMin")) ? formatPrice(Number(data.get("desiredMin"))) : "sem mínimo"} a ${Number(data.get("desiredMax")) ? formatPrice(Number(data.get("desiredMax"))) : "sem máximo"}</small>${data.getAll("desiredAmenities").length ? `<small>Características desejadas: ${escapeHtml(data.getAll("desiredAmenities").map(value => FEATURE_LABELS[value]).filter(Boolean).join(" · "))}</small>` : ""}</div>
    <div class="review-card"><span>CARACTERÍSTICAS</span><strong>${checkedFeatures.length ? escapeHtml(checkedFeatures.join(" · ")) : "Nenhuma selecionada"}</strong><p>${photoCount ? `${photoCount} ${photoCount === 1 ? "foto selecionada" : "fotos selecionadas"}` : "Nenhuma foto selecionada."}</p></div>
    <div class="review-fee"><strong>Intermediação imobiliária</strong><span>A taxa será combinada com a imobiliária responsável. Seu anúncio seguirá para análise.</span></div>`;
}

function openAnnouncement() {
  openModal(`<div class="modal-eyebrow">ANÚNCIO COMPLETO, PASSO A PASSO</div><h2 id="modal-title">Anuncie para permutar</h2>
    <div class="wizard-progress-wrap"><div class="wizard-progress-track"><span data-wizard-progress></span></div><div class="wizard-progress-info"><span data-wizard-position>Etapa 1 de 5</span><span>Você pode voltar e editar antes de enviar.</span></div>
      <div class="wizard-indicators" aria-label="Etapas do anúncio">
        <span data-wizard-indicator="1"><i>1</i> Anunciante</span><span data-wizard-indicator="2"><i>2</i> Imóvel</span><span data-wizard-indicator="3"><i>3</i> Características</span><span data-wizard-indicator="4"><i>4</i> Permuta</span><span data-wizard-indicator="5"><i>5</i> Revisão</span>
      </div>
    </div>
    <form id="announcement-form" novalidate>
      <section class="wizard-step" data-wizard-step="1"><div class="wizard-step-heading"><span>ETAPA 1</span><h3>Quem está anunciando?</h3><p>Essas informações ajudam a identificar o responsável e dar confiança ao anúncio.</p></div><div class="form-grid">${advertiserFields("announcement-role")}<label class="form-field full">WhatsApp ou e-mail<input name="contact" required placeholder="Seu contato"></label></div></section>
      <section class="wizard-step hidden" data-wizard-step="2"><div class="wizard-step-heading"><span>ETAPA 2</span><h3>Conte sobre o imóvel</h3><p>Informe localização, valor e áreas para que as sugestões sejam mais precisas.</p></div><div class="form-grid">
        <label class="form-field full">Descreva o imóvel que você oferece<textarea name="description" required minlength="10" maxlength="700" placeholder="Conte o que ele tem de especial, estado de conservação e outros detalhes importantes."></textarea></label>
        <label class="form-field">Tipo de imóvel<select name="type" required><option value="">Selecione</option><option>Casa</option><option>Apartamento</option><option>Terreno</option><option>Comercial</option></select></label>
        <label class="form-field">Valor estimado<input name="price" type="number" min="1" required placeholder="Ex.: 650000"></label>
        <label class="form-field">Cidade<input name="city" required placeholder="Ex.: Campinas"></label>
        <label class="form-field">Bairro<input name="neighborhood" required placeholder="Ex.: Cambuí"></label>
        <label class="form-field">Área do terreno (m²)<input name="areaLand" type="number" min="0" placeholder="Ex.: 250"></label>
        <label class="form-field">Área construída (m²)<input name="areaBuilt" type="number" min="0" placeholder="Ex.: 120"></label>
        <label class="form-field">IPTU anual (R$)<input name="iptuAnnual" type="number" min="0" placeholder="Ex.: 2400"></label>
        <label class="form-field">Quartos<input name="beds" type="number" min="0" placeholder="Ex.: 3"></label>
        <label class="form-field">Vagas<input name="parking" type="number" min="0" placeholder="Ex.: 2"></label>
        <small class="form-hint full">Informe a área do terreno, a área construída ou ambas. Para apartamentos, informe a área construída.</small>
      </div></section>
      <section class="wizard-step hidden" data-wizard-step="3"><div class="wizard-step-heading"><span>ETAPA 3</span><h3>Complete os detalhes</h3><p>Selecione os itens disponíveis e adicione fotos para deixar seu anúncio mais atraente.</p></div><div class="form-grid">
        <div class="form-section-title">Características do imóvel</div><div class="amenity-grid full">${amenityChoices("amenities")}</div>
        <label class="form-field full">Fotos do imóvel<input name="photos" type="file" accept="image/*" multiple><span class="form-hint">As fotos ajudam os interessados a conhecer melhor o imóvel.</span></label>
      </div></section>
      <section class="wizard-step hidden" data-wizard-step="4"><div class="wizard-step-heading"><span>ETAPA 4</span><h3>O que você quer na troca?</h3><p>Descreva o que procura e informe seus critérios para encontrarmos boas combinações.</p></div><div class="form-grid">
        <label class="form-field full">O que você quer receber na troca?<textarea name="wantedDescription" required minlength="10" maxlength="700" placeholder="Descreva o imóvel que procura e o que é importante para você."></textarea></label>
        <label class="form-field">Tipo desejado<select name="desiredType" required><option value="">Selecione</option><option>Casa</option><option>Apartamento</option><option>Terreno</option><option>Comercial</option><option>Mais de um tipo</option></select></label>
        <label class="form-field">Regiões de interesse<input name="desiredRegion" required placeholder="Cidades ou bairros"></label>
        <label class="form-field">Valor mínimo desejado<input name="desiredMin" type="number" min="0" placeholder="Ex.: 400000"></label>
        <label class="form-field">Valor máximo desejado<input name="desiredMax" type="number" min="0" placeholder="Ex.: 800000"></label>
        <div class="form-field full"><span>Características desejadas <small>(opcional)</small></span><div class="amenity-grid">${amenityChoices("desiredAmenities")}</div></div>
        <label class="form-field full">Como funciona a diferença de valores?<select name="tradeType" required><option value="">Selecione</option><option value="money">Aceito receber / pagar volta em dinheiro</option><option value="equal">Busco troca por valor equivalente</option><option value="property">Aceito outro imóvel como parte da troca</option></select></label>
        <div class="intermediation-banner full"><strong>Intermediação imobiliária</strong><span>Todas as permutas são intermediadas por uma imobiliária. A taxa e as condições serão combinadas diretamente com a imobiliária responsável, antes de avançar com a troca.</span></div>
        <label class="fee-consent full"><input name="intermediaryTerms" type="checkbox" required><span>Estou ciente de que a permuta terá intermediação imobiliária e de que a taxa será combinada com a imobiliária.</span></label>
      </div></section>
      <section class="wizard-step hidden" data-wizard-step="5"><div class="wizard-step-heading"><span>ETAPA 5</span><h3>Revise antes de enviar</h3><p>Confira os dados do anúncio. Se algo precisar de ajuste, volte à etapa correspondente.</p></div><div class="review-summary" data-review-summary></div><label class="review-consent"><input name="confirmReview" type="checkbox" required><span>Revisei as informações e confirmo que estão corretas.</span></label></section>
      <div class="wizard-footer"><button class="button button-outline hidden" type="button" data-wizard-back>← Voltar</button><span class="wizard-footer-note">Seu anúncio será analisado antes de entrar na vitrine.</span><button class="button button-dark" type="button" data-wizard-next>Continuar <span>→</span></button><button class="button button-dark hidden" type="submit" data-wizard-submit>Enviar anúncio para análise <span>↗</span></button></div>
    </form>`);
  modalBackdrop.querySelector(".modal").classList.add("modal-wizard");
  bindAdvertiserFields("announcement-role");
  const form = document.querySelector("#announcement-form");
  let activeStep = 1;
  updateAnnouncementWizard(form, activeStep);
  form.addEventListener("input", event => {
    if (activeStep === 5 && event.target.name !== "confirmReview") renderAnnouncementReview(form);
  });
  form.addEventListener("click", event => {
    if (event.target.closest("[data-wizard-next]")) {
      if (!validateAnnouncementStep(form, activeStep)) return;
      activeStep++;
      updateAnnouncementWizard(form, activeStep);
    }
    if (event.target.closest("[data-wizard-back]")) {
      activeStep--;
      updateAnnouncementWizard(form, activeStep);
    }
  });
  form.addEventListener("change", () => {
    if (activeStep === 5) renderAnnouncementReview(form);
  });
}

function openProfile() {
  openModal(`<div class="modal-eyebrow">SEU ESPAÇO TROCAÊ</div><h2 id="modal-title">Seu perfil</h2><p class="modal-intro">Complete seu perfil para dar mais confiança às suas próximas trocas.</p><div class="form-grid">${advertiserFields("profile-role")}<label class="form-field full">E-mail<input type="email" placeholder="voce@email.com"></label><label class="form-field full">WhatsApp<input placeholder="(00) 00000-0000"></label></div><div class="form-footer"><small>Os dados de contato só aparecem quando houver interesse.</small><button class="button button-dark" data-save-profile>Salvar perfil</button></div>`);
  bindAdvertiserFields("profile-role");
}

function openAdmin() {
  const queue = state.pending.length
    ? state.pending.map(item => `<div class="queue-item"><div><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.location)} · ${escapeHtml(item.owner)}</span></div><div class="queue-actions"><button data-approve="${escapeHtml(item.id)}">Aprovar</button><button data-reject="${escapeHtml(item.id)}">Recusar</button></div></div>`).join("")
    : '<div class="queue-item"><span>Nenhum anúncio aguardando revisão.</span></div>';
  openModal(`<div class="modal-eyebrow">ÁREA DA EQUIPE</div><h2 id="modal-title">Painel de moderação</h2><p class="modal-intro">Visão geral dos cadastros e anúncios enviados para análise.</p><div class="admin-summary"><div class="admin-stat"><strong>${state.pending.length}</strong><span>Anúncios pendentes</span></div><div class="admin-stat"><strong>12</strong><span>Usuários cadastrados</span></div></div><div class="form-section-title">Fila de anúncios</div>${queue}<div class="queue-item"><div><strong>Cadastros de perfil</strong><span>3 perfis aguardando aprovação</span></div><div class="queue-actions"><button data-toast="Área de aprovação de perfis">Revisar</button></div></div><p class="modal-intro" style="margin:15px 0 0">Demonstração: decisões e dados são temporários e não são salvos em um servidor.</p>`);
}

document.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", event => {
  event.preventDefault();
  syncPage(button.dataset.page);
}));
document.querySelectorAll("#announce-button,#hero-announce,#bottom-announce").forEach(button => button.addEventListener("click", openAnnouncement));
document.querySelector("#profile-button").addEventListener("click", openProfile);
function dismissModal() {
  closeModal();
  if (state.page === "admin") {
    state.page = "home";
    document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.page === "home"));
    document.querySelector("#market").classList.remove("hidden");
    renderListings();
  }
}
document.querySelector("#modal-close").addEventListener("click", dismissModal);
modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) dismissModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modalBackdrop.classList.contains("hidden")) dismissModal(); });
document.querySelectorAll("#city-filter,#type-filter,#price-filter,#trade-filter").forEach(input => input.addEventListener("input", renderListings));
document.querySelector("#search-button").addEventListener("click", renderListings);
document.querySelector("#clear-filters").addEventListener("click", clearFilters);
document.querySelector("#empty-clear").addEventListener("click", clearFilters);

function clearFilters() {
  document.querySelector("#city-filter").value = "";
  document.querySelector("#type-filter").value = "";
  document.querySelector("#price-filter").value = "";
  document.querySelector("#trade-filter").value = "";
  renderListings();
}

document.addEventListener("click", event => {
  const interest = event.target.closest("[data-interest]");
  const favorite = event.target.closest("[data-favorite]");
  const close = event.target.closest("[data-close]");
  const contact = event.target.closest("[data-contact]");
  const approve = event.target.closest("[data-approve]");
  const reject = event.target.closest("[data-reject]");
  const toastButton = event.target.closest("[data-toast]");
  if (interest) openInterest(interest.dataset.interest);
  if (favorite) {
    const id = favorite.dataset.favorite;
    const property = [...properties, ...state.userProperties].find(item => String(item.id) === id);
    if (!property) return;
    if (state.interests.has(property.id)) {
      state.interests.delete(property.id);
      showToast("Imóvel removido dos seus interesses.");
    } else {
      state.interests.add(property.id);
      showToast("Imóvel salvo nos seus interesses.");
    }
    document.querySelector("#interest-count").textContent = state.interests.size;
    renderListings();
  }
  if (close) dismissModal();
  if (event.target.closest("[data-show-matches]")) {
    closeModal();
    syncPage("matches");
  }
  if (contact) showToast("Conversa iniciada! No MVP, o chat será integrado nesta área.");
  if (approve || reject) {
    const id = (approve || reject).dataset.approve || (approve || reject).dataset.reject;
    const item = state.pending.find(pending => pending.id === id);
    state.pending = state.pending.filter(pending => pending.id !== id);
    const newMatch = Boolean(approve && item?.property && state.matchesProfile
      && String(item.property.id) !== String(state.matchesProfile.id)
      && scorePreference(state.matchesProfile, item.property).score >= 60);
    if (approve && item && item.property) {
      properties.unshift(item.property);
      document.querySelector("#match-count").textContent = matchesForProfile().length;
    }
    showToast(approve
      ? newMatch ? "Anúncio publicado! Há um novo imóvel compatível com sua busca." : "Anúncio aprovado e publicado."
      : "Anúncio recusado.");
    openAdmin();
  }
  if (toastButton) showToast(`${toastButton.dataset.toast}: recurso demonstrativo.`);
  if (event.target.closest("[data-save-profile]")) { showToast("Perfil atualizado (demonstração)."); closeModal(); }
});

document.addEventListener("submit", event => {
  if (event.target.id !== "announcement-form") return;
  event.preventDefault();
  const form = event.target;
  const invalidStep = [1, 2, 3, 4, 5].find(step => {
    updateAnnouncementWizard(form, step);
    return !validateAnnouncementStep(form, step);
  });
  if (invalidStep) return;
  const data = new FormData(form);
  const price = Number(data.get("price"));
  const desiredMin = Number(data.get("desiredMin")) || 0;
  const desiredMax = Number(data.get("desiredMax")) || 0;
  if (desiredMin && desiredMax && desiredMin > desiredMax) {
    showToast("O valor mínimo desejado precisa ser menor que o máximo.");
    return;
  }
  const tradeType = data.get("tradeType");
  const tradeLabels = { money: "Aceita volta em dinheiro", equal: "Prefere troca equivalente", property: "Aceita outro imóvel" };
  const advertiserRole = data.get("advertiserRole");
  const advertiserLabels = { owner: "Proprietário(a)", broker: "Corretor(a)", agency: "Imobiliária" };
  const profileName = advertiserRole === "agency" ? data.get("company") : data.get("owner");
  const selectedPhoto = data.get("photos")?.[0];
  const property = {
    id: `user-${Date.now()}`,
    name: `${data.get("type")} em ${data.get("neighborhood")}`,
    type: data.get("type"),
    city: data.get("city"),
    neighborhood: data.get("neighborhood"),
    price,
    area: Number(data.get("areaBuilt")) || Number(data.get("areaLand")),
    areaLand: Number(data.get("areaLand")) || 0,
    areaBuilt: Number(data.get("areaBuilt")) || 0,
    iptuAnnual: Number(data.get("iptuAnnual")) || 0,
    beds: Number(data.get("beds")) || 0,
    parking: Number(data.get("parking")) || 0,
    amenities: data.getAll("amenities"),
    trade: tradeLabels[tradeType],
    tradeType,
    photo: `photo-${(state.userProperties.length % 6) + 1}`,
    owner: profileName,
    advertiserRole,
    creci: data.get("creci") || "",
    description: String(data.get("description") || "").trim(),
    wantedDescription: String(data.get("wantedDescription") || "").trim(),
    desired: `${data.get("desiredType")} em ${data.get("desiredRegion")}`,
    desiredType: data.get("desiredType"),
    desiredRegion: data.get("desiredRegion"),
    desiredAmenities: data.getAll("desiredAmenities"),
    desiredMin,
    desiredMax,
    photoUrl: selectedPhoto?.size ? URL.createObjectURL(selectedPhoto) : "",
    intermediaryFeePolicy: data.get("intermediaryTerms") === "on" ? "negotiated" : ""
  };
  state.ownProperties.add(String(property.id));
  state.pending.unshift({
    id: `p-${property.id}`,
    name: property.name,
    location: `${property.city} · ${property.neighborhood}`,
    owner: `${advertiserLabels[advertiserRole]} · ${profileName}`,
    property
  });
  state.matchesProfile = property;
  const matches = matchesForProfile();
  const matchMessage = matches.length
    ? ` Encontramos ${matches.length} possível ${matches.length === 1 ? "combinação" : "combinações"} para você.`
    : "";
  openModal(`<div class="modal-success"><div class="success-mark">✓</div><h2 id="modal-title">Anúncio enviado!</h2><p>Seu imóvel entrou na fila de revisão. Suas recomendações consideram os tipos, as regiões e os valores informados.${matchMessage}</p>${matches.length ? `<button class="button button-dark" data-show-matches>Ver ${matches.length} ${matches.length === 1 ? "combinação" : "combinações"} <span>↗</span></button>` : '<button class="button button-dark" data-close>Continuar <span>↗</span></button>'}</div>`);
  document.querySelector("#match-count").textContent = matches.length;
});

renderListings();
