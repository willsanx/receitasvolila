/* =================================================================
   Cucas da Vó Lila — Sales Page JS
   Este objeto espelha o conteúdo de config.json. A página tenta
   carregar config.json quando hospedada (funciona editar só ele);
   se não conseguir (ex: testando localmente com duplo clique),
   usa os valores embutidos aqui como reserva.
   ================================================================= */

let CONFIG = {
  checkout: {
    checkout_url: "https://pay.cakto.com.br/37xbws9_1011497"
  },
  pricing: {
    price: 17.90,
    value_anchor: 37.00
  },
  urgency: {
    badge_text: "Oferta de lançamento",
    end_date_iso: "2026-08-20T23:59:59-03:00",
    note: "Esse valor de lançamento é por tempo limitado — depois volta ao preço cheio."
  },
  testimonials: {
    items: [
      { name: "[nome da sua cliente]", quote: "[cole aqui o depoimento real depois do lançamento]", rating: 5 },
      { name: "[nome da sua cliente]", quote: "[cole aqui o depoimento real depois do lançamento]", rating: 5 },
      { name: "[nome da sua cliente]", quote: "[cole aqui o depoimento real depois do lançamento]", rating: 5 }
    ]
  },
  faq: [
    { q: "O que é cuca, afinal?", a: "Cuca é um bolo de origem alemã (do termo 'Kuchen'), muito tradicional no Sul do Brasil. Tem uma massa fofinha, tipo pão doce, coberta por uma farofa crocante de manteiga, açúcar e farinha — e geralmente leva alguma fruta, como banana, uva ou maçã." },
    { q: "É um livro físico ou digital?", a: "100% digital. Você recebe um PDF que pode ler no celular, tablet ou computador, e também pode imprimir se preferir." },
    { q: "Preciso de ingredientes difíceis de achar?", a: "Não. Todos os ingredientes são simples, encontrados em qualquer mercado — farinha, fermento biológico, manteiga, açúcar e a fruta de sua escolha." },
    { q: "Preciso saber fazer massa com fermento?", a: "Não precisa de experiência prévia. Cada receita traz o passo a passo completo da massa e da farofa, do jeito que sempre dá certo." },
    { q: "Como recebo depois de comprar?", a: "Na hora. Assim que o pagamento é aprovado, o link de acesso chega no seu e-mail em poucos minutos." },
    { q: "E se eu não gostar?", a: "Você tem 7 dias de garantia incondicional. Se não for pra você, devolvemos 100% do valor, sem perguntas." }
  ]
};

document.addEventListener("DOMContentLoaded", loadConfigAndInit);

async function loadConfigAndInit(){
  try{
    const res = await fetch("config.json", { cache: "no-store" });
    if(res.ok){
      const remote = await res.json();
      CONFIG = Object.assign({}, CONFIG, remote);
    }
  }catch(err){
    console.info("Não foi possível carregar config.json (normal ao testar localmente). Usando os valores embutidos em script.js.");
  }

  initPriceDisplay();
  initCountdown();
  initTestimonials();
  initFaq();
  initFooterYear();
  initNavShadowOnScroll();
}

/* ---------------- Price display + CTA link ---------------- */
function initPriceDisplay(){
  const { price, value_anchor } = CONFIG.pricing;
  const priceFinalEl = document.getElementById("price-final");
  const priceAnchorEl = document.getElementById("price-anchor");
  const ctaBtn = document.getElementById("cta-final");

  const fmt = (n) => "R$ " + n.toFixed(2).replace(".", ",");

  if(priceFinalEl) priceFinalEl.textContent = fmt(price);
  if(priceAnchorEl) priceAnchorEl.textContent = fmt(value_anchor);
  if(ctaBtn){
    ctaBtn.href = CONFIG.checkout.checkout_url;
    ctaBtn.textContent = "Quero Garantir Minhas Receitas — " + fmt(price);
  }
}

/* ---------------- Countdown ---------------- */
function initCountdown(){
  const badgeEl = document.getElementById("urgency-badge");
  const noteEl = document.getElementById("urgency-note");
  if(badgeEl) badgeEl.textContent = CONFIG.urgency.badge_text;
  if(noteEl) noteEl.textContent = CONFIG.urgency.note;

  const target = new Date(CONFIG.urgency.end_date_iso).getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minEl = document.getElementById("cd-min");
  const secEl = document.getElementById("cd-sec");
  const wrapEl = document.getElementById("countdown");

  if(!daysEl || isNaN(target)) return;

  function pad(n){ return String(n).padStart(2,"0"); }

  function tick(){
    const now = Date.now();
    const diff = target - now;

    if(diff <= 0){
      if(wrapEl) wrapEl.style.display = "none";
      clearInterval(timer);
      return;
    }

    const days = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff / (1000*60*60)) % 24);
    const minutes = Math.floor((diff / (1000*60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minEl.textContent = pad(minutes);
    secEl.textContent = pad(seconds);
  }

  tick();
  const timer = setInterval(tick, 1000);
}

/* ---------------- Testimonials ---------------- */
function initTestimonials(){
  const grid = document.getElementById("testimonials-grid");
  const emptyNote = document.getElementById("testimonials-empty-note");
  if(!grid) return;

  const items = (CONFIG.testimonials && CONFIG.testimonials.items) || [];
  const isPlaceholder = (t) => /\[.*\]/.test(t.name) || /\[.*\]/.test(t.quote);
  const realItems = items.filter(t => !isPlaceholder(t));

  if(realItems.length === 0){
    grid.hidden = true;
    if(emptyNote) emptyNote.hidden = false;
    return;
  }

  grid.innerHTML = realItems.map(t => `
    <div class="testimonial-card">
      <div class="testimonial-card__stars">${"★".repeat(t.rating || 5)}</div>
      <p class="testimonial-card__quote">"${escapeHtml(t.quote)}"</p>
      <p class="testimonial-card__name">${escapeHtml(t.name)}</p>
    </div>
  `).join("");
}

function escapeHtml(str){
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------- FAQ accordion ---------------- */
function initFaq(){
  const wrap = document.getElementById("accordion");
  if(!wrap) return;

  wrap.innerHTML = CONFIG.faq.map((item, i) => `
    <div class="accordion-item" id="faq-${i}">
      <button class="accordion-item__q" aria-expanded="false" aria-controls="faq-a-${i}">
        ${escapeHtml(item.q)}
      </button>
      <div class="accordion-item__a" id="faq-a-${i}">
        <p>${escapeHtml(item.a)}</p>
      </div>
    </div>
  `).join("");

  wrap.querySelectorAll(".accordion-item").forEach(item => {
    const btn = item.querySelector(".accordion-item__q");
    const answer = item.querySelector(".accordion-item__a");

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      wrap.querySelectorAll(".accordion-item.is-open").forEach(open => {
        if(open !== item){
          open.classList.remove("is-open");
          open.querySelector(".accordion-item__q").setAttribute("aria-expanded","false");
          open.querySelector(".accordion-item__a").style.maxHeight = null;
        }
      });

      item.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 40 + "px" : null;
    });
  });
}

/* ---------------- misc ---------------- */
function initFooterYear(){
  const el = document.getElementById("footer-year");
  if(el) el.textContent = new Date().getFullYear();
}

function initNavShadowOnScroll(){
  const nav = document.getElementById("nav");
  if(!nav) return;
  window.addEventListener("scroll", () => {
    nav.style.boxShadow = window.scrollY > 8 ? "0 4px 16px -8px rgba(59,46,34,0.25)" : "none";
  });
}
