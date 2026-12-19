document.addEventListener("DOMContentLoaded", () => {
  const VALID_SECTIONS = ["inicio", "quemsoueu", "empresas"];
  const sectionLinks = Array.from(document.querySelectorAll("a[data-section]"));
  if (!sectionLinks.length) return;

  const navLinks = Array.from(document.querySelectorAll(".nav-links a[data-section]"));
  const sections = VALID_SECTIONS
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!sections.length) return;

  const isFileProtocol = window.location.protocol === "file:";
  let basePrefix = "";
  if (!isFileProtocol) {
    const cleanMatch = window.location.pathname.match(/^(.*?)\/(?:inicio|quemsoueu|empresas)\/?$/i);
    if (cleanMatch) {
      basePrefix = cleanMatch[1];
    } else {
      const indexMatch = window.location.pathname.match(/^(.*?)\/index\.html$/i);
      if (indexMatch) {
        basePrefix = indexMatch[1];
      } else {
        basePrefix = window.location.pathname.replace(/\/+$/, "");
      }
    }
  }

  sectionLinks.forEach((link) => {
    const sec = link.dataset.section;
    if (VALID_SECTIONS.includes(sec)) {
      link.setAttribute("href", `${basePrefix}/${sec}`);
    }
  });

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
  };

  const ensureBaseForCleanUrl = () => {
    if (isFileProtocol || document.querySelector("base")) return;
    const base = document.createElement("base");
    base.href = `${basePrefix}/`;
    document.head.appendChild(base);
  };

  const navigateToSection = (sectionId, { pushHistory = true, behavior = "smooth" } = {}) => {
    if (!VALID_SECTIONS.includes(sectionId)) return;
    const target = document.getElementById(sectionId);
    if (!target) return;

    target.scrollIntoView({ behavior, block: "start" });
    setActiveLink(sectionId);

    if (pushHistory && !isFileProtocol) {
      ensureBaseForCleanUrl();
      const cleanUrl = `${basePrefix}/${sectionId}`;
      if (window.location.pathname !== cleanUrl || window.location.hash) {
        try {
          window.history.pushState({ section: sectionId }, "", cleanUrl);
        } catch (_) { /* ignora em contextos restritos */ }
      }
    }
  };

  sectionLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      const sectionId = link.dataset.section;
      if (!VALID_SECTIONS.includes(sectionId)) return;
      event.preventDefault();
      navigateToSection(sectionId, { pushHistory: true, behavior: "smooth" });
    });
  });

  const getSectionFromUrl = () => {
    const m = window.location.pathname.match(/\/(inicio|quemsoueu|empresas)\/?$/i);
    if (m && VALID_SECTIONS.includes(m[1].toLowerCase())) {
      return m[1].toLowerCase();
    }
    const hash = window.location.hash.replace(/^#/, "").toLowerCase();
    if (VALID_SECTIONS.includes(hash)) {
      return hash;
    }
    return null;
  };

  window.addEventListener("popstate", () => {
    const sectionId = getSectionFromUrl() || "inicio";
    navigateToSection(sectionId, { pushHistory: false, behavior: "smooth" });
  });

  const initialSection = getSectionFromUrl();
  if (initialSection) {
    if (window.location.hash && !isFileProtocol) {
      ensureBaseForCleanUrl();
      try {
        window.history.replaceState({ section: initialSection }, "", `${basePrefix}/${initialSection}`);
      } catch (_) { /* ignora */ }
    }
    window.addEventListener("load", () => {
      navigateToSection(initialSection, { pushHistory: false, behavior: "smooth" });
    });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }
});



 // QUESTIONÁRIO
 
const quizForm = document.getElementById('questionario-form');
const quizResults = document.getElementById('quiz-results');
const quizResultList = document.getElementById('quiz-result-list');
const quizRestart = document.getElementById('quiz-restart');

const empresas = {
  luar: {
    nome: 'Luar do Pijama',
    pagina: '/empresas/luar-do-pijama',
    resumo: 'Uma noite do pijama intimista em casa, para meninas e meninos de 5 a 10 anos.'
  },
  encantare: {
    nome: 'Encantare',
    pagina: '/empresas/encantare',
    resumo: 'Personagens vivos personalizados, para qualquer ambiente e faixa etária.'
  },
  shine: {
    nome: 'Shine Glow',
    pagina: '/empresas/shine-glow',
    resumo: 'Brilho e descontração em festas infantis, formaturas, 15 anos e casamentos.'
  },
  quintal: {
    nome: 'Quintal Adoleta',
    pagina: '/empresas/quintal-adoleta',
    resumo: 'Espaço kids com brinquedos e mobiliário para crianças de 6 meses a 12 anos.'
  },
  colore: {
    nome: 'Colorê',
    pagina: '/empresas/colore',
    resumo: 'Recreação para entreter as crianças e maquiagem artística a partir de 5 anos.'
  }
};

function calcularSugestoes(respostas) {
  const pontos = { luar: 0, encantare: 0, shine: 0, quintal: 0, colore: 0 };

  if (respostas.evento === 'pijama') pontos.luar += 5;
  if (respostas.evento === 'celebracao') {
    pontos.shine += 3;
    pontos.encantare += 1;
    pontos.quintal += 1;
    pontos.colore += 1;
  }
  if (respostas.evento === 'corporativo') {
    pontos.quintal += 2;
    pontos.colore += 2;
    pontos.encantare += 1;
  }
  if (respostas.evento === 'infantil') {
    pontos.luar += 1;
    pontos.shine += 1;
    pontos.quintal += 1;
    pontos.colore += 1;
    pontos.encantare += 1;
  }

  if (respostas.idade === 'bebes') pontos.quintal += 4;
  if (respostas.idade === '5a10') {
    pontos.luar += 3;
    pontos.quintal += 3;
    pontos.shine += 2;
    pontos.colore += 2;
  }
  if (respostas.idade === '11a12') {
    pontos.quintal += 3;
    pontos.shine += 2;
    pontos.colore += 2;
  }
  if (respostas.idade === 'adolescentes') {
    pontos.shine += 2;
    pontos.colore += 1;
  }
  if (respostas.idade === 'mista') {
    pontos.quintal += 2;
    pontos.encantare += 2;
    pontos.shine += 1;
    pontos.colore += 1;
  }
  pontos.encantare += 1;

  if (respostas.local === 'casa') {
    pontos.luar += 3;
    pontos.quintal += 2;
    pontos.encantare += 1;
  }
  if (respostas.local === 'salao') {
    pontos.shine += 3;
    pontos.quintal += 2;
    pontos.colore += 1;
    pontos.encantare += 1;
  }
  if (respostas.local === 'chacara') pontos.quintal += 3;
  if (respostas.local === 'outro') pontos.encantare += 2;

  const pontosPorExperiencia = {
    pijama: { luar: 5 },
    personagem: { encantare: 5 },
    brilho: { shine: 5 },
    'espaco-kids': { quintal: 5 },
    recreacao: { colore: 5 },
    maquiagem: { colore: 3, shine: 2 },
    complemento: { encantare: 3 }
  };
  respostas.experiencias.forEach((experiencia) => {
    Object.entries(pontosPorExperiencia[experiencia]).forEach(([empresa, valor]) => {
      pontos[empresa] += valor;
    });
  });

  return Object.entries(pontos)
    .filter(([, pontuacao]) => pontuacao > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => empresas[id]);
}

if (quizForm && quizResults && quizResultList && quizRestart) {
  quizForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!quizForm.reportValidity()) return;

    const dados = new FormData(quizForm);
    const sugestoes = calcularSugestoes({
      evento: dados.get('evento'),
      idade: dados.get('idade'),
      local: dados.get('local'),
      experiencias: dados.getAll('experiencia')
    });

    quizResultList.replaceChildren();
    sugestoes.forEach((empresa) => {
      const card = document.createElement('article');
      card.className = 'quiz-result-card';

      const nome = document.createElement('h3');
      nome.textContent = empresa.nome;
      const resumo = document.createElement('p');
      resumo.textContent = empresa.resumo;
      const link = document.createElement('a');
      link.href = empresa.pagina;
      link.textContent = 'Conheça a empresa →';

      card.append(nome, resumo, link);
      quizResultList.append(card);
    });

    quizForm.hidden = true;
    quizResults.hidden = false;
    quizResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  quizRestart.addEventListener('click', () => {
    quizForm.reset();
    quizForm.hidden = false;
    quizResults.hidden = true;
    quizForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}