const properties = [
  { id: 1, name: "Casa com jardim e luz natural", type: "Casa", city: "Campinas", neighborhood: "Cambuí", price: 780000, area: 168, beds: 3, parking: 2, trade: "Aceita volta em dinheiro", tradeType: "money", photo: "photo-1", owner: "Marina A.", desired: "Apartamento em São Paulo ou Campinas", desiredType: "Apartamento", desiredRegion: "São Paulo, Campinas", desiredMin: 500000, desiredMax: 900000 },
  { id: 2, name: "Apartamento perto de tudo", type: "Apartamento", city: "São Paulo", neighborhood: "Pinheiros", price: 640000, area: 92, beds: 2, parking: 1, trade: "Prefere troca equivalente", tradeType: "equal", photo: "photo-2", owner: "João P.", desired: "Casa com quintal na zona oeste", desiredType: "Casa", desiredRegion: "São Paulo", desiredMin: 600000, desiredMax: 1000000 },
  { id: 3, name: "Casa ampla em rua tranquila", type: "Casa", city: "Curitiba", neighborhood: "Juvevê", price: 920000, area: 210, beds: 4, parking: 2, trade: "Aceita outro imóvel", tradeType: "property", photo: "photo-3", owner: "Camila R.", desired: "Apartamento menor ou terreno", desiredType: "Apartamento", desiredRegion: "Curitiba", desiredMin: 450000, desiredMax: 800000 },
  { id: 4, name: "Apartamento com varanda", type: "Apartamento", city: "Campinas", neighborhood: "Taquaral", price: 495000, area: 76, beds: 2, parking: 1, trade: "Aceita volta em dinheiro", tradeType: "money", photo: "photo-4", owner: "Rafael M.", desired: "Casa ou terreno em Campinas", desiredType: "Casa", desiredRegion: "Campinas", desiredMin: 450000, desiredMax: 800000 },
  { id: 5, name: "Refúgio com vista para o verde", type: "Casa", city: "Atibaia", neighborhood: "Jardim Paulista", price: 1150000, area: 245, beds: 4, parking: 3, trade: "Prefere troca equivalente", tradeType: "equal", photo: "photo-5", owner: "Ana L.", desired: "Apartamento em São Paulo", desiredType: "Apartamento", desiredRegion: "São Paulo", desiredMin: 700000, desiredMax: 1200000 },
  { id: 6, name: "Espaço comercial versátil", type: "Comercial", city: "São Paulo", neighborhood: "Vila Madalena", price: 530000, area: 105, beds: 0, parking: 2, trade: "Aceita outro imóvel", tradeType: "property", photo: "photo-6", owner: "Pedro S.", desired: "Imóvel residencial na zona oeste", desiredType: "Apartamento", desiredRegion: "São Paulo", desiredMin: 400000, desiredMax: 700000 }
];

const state = {
  page: "home",
  interests: new Set(),
  pending: [
    { id: "p1", name: "Sobrado com área gourmet", location: "Sorocaba · Campolim", owner: "Fernanda M." },
    { id: "p2", name: "Terreno em condomínio", location: "Indaiatuba · Helvétia", owner: "Lucas T." }
  ],
  userProperties: []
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

function visibleProperties() {
  const query = document.querySelector("#city-filter").value.trim().toLocaleLowerCase("pt-BR");
  const type = document.querySelector("#type-filter").value;
  const maxPrice = Number(document.querySelector("#price-filter").value) || Infinity;
  const trade = document.querySelector("#trade-filter").value;
  let items = [...properties, ...state.userProperties];
  if (state.page === "interests") items = items.filter(item => state.interests.has(item.id));
  if (query) items = items.filter(item => `${item.city} ${item.neighborhood}`.toLocaleLowerCase("pt-BR").includes(query));
  if (type) items = items.filter(item => item.type === type);
  if (maxPrice !== Infinity) items = items.filter(item => item.price <= maxPrice);
  if (trade) items = items.filter(item => item.tradeType === trade);
  return items;
}

function propertyCard(property) {
  const saved = state.interests.has(property.id);
  const beds = property.beds ? `${property.beds} quartos` : property.type === "Comercial" ? "Comercial" : "Quartos não informados";
  return `<article class="property-card">
    <div class="property-photo ${property.photo}" ${property.photoUrl ? `style="background-image:url('${escapeHtml(property.photoUrl)}')"` : ""}><span class="photo-tag">${escapeHtml(property.type)}</span><button class="favorite ${saved ? "saved" : ""}" data-favorite="${escapeHtml(property.id)}" aria-label="${saved ? "Remover dos interesses" : "Salvar imóvel"}">${saved ? "♥" : "♡"}</button></div>
    <div class="property-content">
      <div class="property-location">${escapeHtml(property.neighborhood)} <span>·</span> ${escapeHtml(property.city)}</div>
      <div class="property-title-row"><h3 class="property-title">${escapeHtml(property.name)}</h3><span class="property-price">${formatPrice(property.price)}</span></div>
      <div class="property-specs"><span><i class="spec-icon">⌂</i> ${property.area} m²</span><span><i class="spec-icon">▦</i> ${beds}</span><span><i class="spec-icon">▤</i> ${property.parking} vaga${property.parking === 1 ? "" : "s"}</span></div>
      <div class="trade-note"><i></i>${escapeHtml(property.trade)}</div>
      <button class="card-action" data-interest="${escapeHtml(property.id)}">${saved ? "Ver contato do proprietário" : "Tenho interesse em permutar"} <span aria-hidden="true">↗</span></button>
    </div>
  </article>`;
}

function renderListings() {
  const items = visibleProperties();
  grid.innerHTML = items.map(propertyCard).join("");
  grid.classList.toggle("hidden", items.length === 0);
  document.querySelector("#empty-state").classList.toggle("hidden", items.length !== 0);
  document.querySelector("#results-count").textContent = `${items.length} ${items.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}`;
  document.querySelector("#listing-title").innerHTML = state.page === "interests"
    ? 'Seus imóveis de interesse <span>✳</span>'
    : state.page === "admin" ? 'Anúncios para moderação <span>✳</span>' : 'Imóveis com vontade de trocar <span>✳</span>';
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
  const property = [...properties, ...state.userProperties].find(item => item.id === id);
  if (!property) return;
  if (!state.interests.has(id)) {
    state.interests.add(id);
    document.querySelector("#interest-count").textContent = state.interests.size;
    renderListings();
    showToast("Interesse registrado! O contato já está disponível.");
  }
  openModal(`<div class="modal-eyebrow">UMA NOVA POSSIBILIDADE</div><h2>Converse com ${escapeHtml(property.owner)}</h2><p class="modal-intro">Você demonstrou interesse em <strong>${escapeHtml(property.name)}</strong>. No produto final, este contato será liberado após a conexão entre os perfis.</p><div class="contact-card"><strong>${escapeHtml(property.owner)}</strong><br>WhatsApp: (11) 99999-0000<br>E-mail: contato@exemplo.com<br><br><span>Busca: ${escapeHtml(property.desired)}</span></div><button class="button button-dark" data-contact>Iniciar conversa <span>↗</span></button>`);
}

function profileFields(profileSelectId) {
  return `<label class="form-field full">Tipo de cadastro
      <select name="profile" id="${profileSelectId}" required><option value="pf">Pessoa física</option><option value="pj">Pessoa jurídica / Imobiliária</option></select>
    </label>
    <label class="form-field" data-profile-field="person">Nome completo<input name="owner" required placeholder="Seu nome"></label>
    <label class="form-field" data-profile-field="person">CPF<input name="document" required placeholder="000.000.000-00"></label>
    <label class="form-field hidden" data-profile-field="company">Nome da imobiliária / empresa<input name="company" placeholder="Razão social ou nome fantasia"></label>
    <label class="form-field hidden" data-profile-field="company">CNPJ<input name="companyDocument" placeholder="00.000.000/0000-00"></label>
    <label class="form-field hidden" data-profile-field="company">CRECI<input name="creci" placeholder="Número do CRECI"></label>`;
}

function bindProfileFields(selectId) {
  const select = document.querySelector(`#${selectId}`);
  if (!select) return;
  const update = () => {
    const company = select.value === "pj";
    document.querySelectorAll("[data-profile-field='person']").forEach(field => {
      field.classList.toggle("hidden", company);
      field.querySelectorAll("input").forEach(input => { input.required = !company; });
    });
    document.querySelectorAll("[data-profile-field='company']").forEach(field => {
      field.classList.toggle("hidden", !company);
      field.querySelectorAll("input").forEach(input => { input.required = company; });
    });
  };
  select.addEventListener("change", update);
  update();
}

function openAnnouncement() {
  openModal(`<div class="modal-eyebrow">SEU IMÓVEL MERECE UMA NOVA HISTÓRIA</div><h2 id="modal-title">Anuncie para permutar</h2><p class="modal-intro">Conte um pouco sobre o que você tem e o que gostaria de encontrar.</p>
    <form id="announcement-form">
      <div class="form-grid">
        <div class="form-section-title">Sobre você</div>
        ${profileFields("announcement-profile")}
        <label class="form-field">WhatsApp ou e-mail<input name="contact" required placeholder="Seu contato"></label>
        <div class="form-section-title">O imóvel que você tem</div>
        <label class="form-field">Tipo de imóvel<select name="type" required><option value="">Selecione</option><option>Casa</option><option>Apartamento</option><option>Terreno</option><option>Comercial</option></select></label>
        <label class="form-field">Valor estimado<input name="price" type="number" min="1" required placeholder="Ex.: 650000"></label>
        <label class="form-field">Cidade<input name="city" required placeholder="Ex.: Campinas"></label>
        <label class="form-field">Bairro<input name="neighborhood" required placeholder="Ex.: Cambuí"></label>
        <label class="form-field">Área (m²)<input name="area" type="number" min="1" required placeholder="Ex.: 120"></label>
        <label class="form-field">Quartos<input name="beds" type="number" min="0" placeholder="Ex.: 3"></label>
        <label class="form-field">Vagas<input name="parking" type="number" min="0" placeholder="Ex.: 2"></label>
        <label class="form-field full">Fotos do imóvel<input name="photos" type="file" accept="image/*" multiple></label>
        <div class="form-section-title">O que você busca</div>
        <label class="form-field">Tipo desejado<select name="desiredType" required><option value="">Selecione</option><option>Casa</option><option>Apartamento</option><option>Terreno</option><option>Comercial</option><option>Mais de um tipo</option></select></label>
        <label class="form-field">Regiões de interesse<input name="desiredRegion" required placeholder="Cidades ou bairros"></label>
        <label class="form-field">Valor mínimo desejado<input name="desiredMin" type="number" min="0" placeholder="Ex.: 400000"></label>
        <label class="form-field">Valor máximo desejado<input name="desiredMax" type="number" min="0" placeholder="Ex.: 800000"></label>
        <label class="form-field full">Como funciona a diferença de valores?
          <select name="tradeType" required><option value="">Selecione</option><option value="money">Aceito receber / pagar volta em dinheiro</option><option value="equal">Busco troca por valor equivalente</option><option value="property">Aceito outro imóvel como parte da troca</option></select>
        </label>
      </div>
      <div class="form-footer"><small>Seu anúncio será revisado antes de aparecer na vitrine.</small><button class="button button-dark" type="submit">Enviar para análise <span>↗</span></button></div>
    </form>`);
  bindProfileFields("announcement-profile");
}

function openProfile() {
  openModal(`<div class="modal-eyebrow">SEU ESPAÇO TROCAÊ</div><h2 id="modal-title">Seu perfil</h2><p class="modal-intro">Complete seu perfil para dar mais confiança às suas próximas trocas.</p><div class="form-grid">${profileFields("profile-type")}<label class="form-field full">E-mail<input type="email" placeholder="voce@email.com"></label><label class="form-field full">WhatsApp<input placeholder="(00) 00000-0000"></label></div><div class="form-footer"><small>Os dados de contato só aparecem quando houver interesse.</small><button class="button button-dark" data-save-profile>Salvar perfil</button></div>`);
  bindProfileFields("profile-type");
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
  if (state.page !== "home" && state.page !== "interests") syncPage("home");
  else renderListings();
}

document.addEventListener("click", event => {
  const interest = event.target.closest("[data-interest]");
  const favorite = event.target.closest("[data-favorite]");
  const close = event.target.closest("[data-close]");
  const contact = event.target.closest("[data-contact]");
  const approve = event.target.closest("[data-approve]");
  const reject = event.target.closest("[data-reject]");
  const toastButton = event.target.closest("[data-toast]");
  if (interest) openInterest(Number(interest.dataset.interest));
  if (favorite) {
    const id = Number(favorite.dataset.favorite);
    if (state.interests.has(id)) {
      state.interests.delete(id);
      showToast("Imóvel removido dos seus interesses.");
    } else {
      state.interests.add(id);
      showToast("Imóvel salvo nos seus interesses.");
    }
    document.querySelector("#interest-count").textContent = state.interests.size;
    renderListings();
  }
  if (close) dismissModal();
  if (contact) showToast("Conversa iniciada! No MVP, o chat será integrado nesta área.");
  if (approve || reject) {
    const id = (approve || reject).dataset.approve || (approve || reject).dataset.reject;
    const item = state.pending.find(pending => pending.id === id);
    state.pending = state.pending.filter(pending => pending.id !== id);
    if (approve && item && item.property) properties.unshift(item.property);
    showToast(approve ? "Anúncio aprovado e publicado." : "Anúncio recusado.");
    openAdmin();
  }
  if (toastButton) showToast(`${toastButton.dataset.toast}: recurso demonstrativo.`);
  if (event.target.closest("[data-save-profile]")) { showToast("Perfil atualizado (demonstração)."); closeModal(); }
});

document.addEventListener("submit", event => {
  if (event.target.id !== "announcement-form") return;
  event.preventDefault();
  const data = new FormData(event.target);
  const price = Number(data.get("price"));
  const desiredMin = Number(data.get("desiredMin")) || 0;
  const desiredMax = Number(data.get("desiredMax")) || 0;
  if (desiredMin && desiredMax && desiredMin > desiredMax) {
    showToast("O valor mínimo desejado precisa ser menor que o máximo.");
    return;
  }
  const tradeType = data.get("tradeType");
  const tradeLabels = { money: "Aceita volta em dinheiro", equal: "Prefere troca equivalente", property: "Aceita outro imóvel" };
  const profileName = data.get("profile") === "pj" ? data.get("company") : data.get("owner");
  const selectedPhoto = data.get("photos")?.[0];
  const property = {
    id: `user-${Date.now()}`,
    name: `${data.get("type")} em ${data.get("neighborhood")}`,
    type: data.get("type"),
    city: data.get("city"),
    neighborhood: data.get("neighborhood"),
    price,
    area: Number(data.get("area")),
    beds: Number(data.get("beds")) || 0,
    parking: Number(data.get("parking")) || 0,
    trade: tradeLabels[tradeType],
    tradeType,
    photo: `photo-${(state.userProperties.length % 6) + 1}`,
    owner: profileName,
    desired: `${data.get("desiredType")} em ${data.get("desiredRegion")}`,
    desiredType: data.get("desiredType"),
    desiredRegion: data.get("desiredRegion"),
    desiredMin,
    desiredMax,
    photoUrl: selectedPhoto?.size ? URL.createObjectURL(selectedPhoto) : ""
  };
  state.pending.unshift({
    id: `p-${property.id}`,
    name: property.name,
    location: `${property.city} · ${property.neighborhood}`,
    owner: profileName,
    property
  });
  const matches = properties.filter(candidate => {
    const ownerWantsThis = candidate.desiredType === property.type
      && candidate.desiredRegion.toLocaleLowerCase("pt-BR").includes(property.city.toLocaleLowerCase("pt-BR"))
      && candidate.price >= property.desiredMin
      && (!property.desiredMax || candidate.price <= property.desiredMax);
    const thisOwnerWantsCandidate = property.desiredType === candidate.type
      && property.desiredRegion.toLocaleLowerCase("pt-BR").includes(candidate.city.toLocaleLowerCase("pt-BR"))
      && property.price >= candidate.desiredMin
      && (!candidate.desiredMax || property.price <= candidate.desiredMax);
    return ownerWantsThis && thisOwnerWantsCandidate;
  });
  const matchMessage = matches.length
    ? ` Encontramos ${matches.length} possível ${matches.length === 1 ? "combinação" : "combinações"} para você: ${matches.map(match => escapeHtml(match.name)).join(", ")}.`
    : "";
  openModal(successContent("Anúncio enviado!", `Seu imóvel entrou na fila de revisão. Quando for aprovado, aparecerá na vitrine.${matchMessage}`));
});

renderListings();
