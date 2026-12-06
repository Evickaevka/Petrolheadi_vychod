const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

if (menuToggle && primaryNav) {
  const setMenuOpen = (isOpen) => {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
  };

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

const galleryFilters = document.querySelector(".gallery-filters");

if (galleryFilters) {
  const galleryCards = document.querySelectorAll(".gallery-card");

  galleryFilters.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const filter = event.target.closest("button[data-filter]");
    if (!(filter instanceof HTMLButtonElement)) {
      return;
    }

    const category = filter.dataset.filter;
    galleryCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });

    galleryFilters.querySelectorAll("button[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button === filter));
    });
  });
}

const registrationForm = document.querySelector("#registration-form");

if (registrationForm instanceof HTMLFormElement) {
  const photoInputs = registrationForm.querySelectorAll('input[type="file"]');
  const phoneInput = registrationForm.querySelector('input[name="telefon"]');
  const registrationStatus = document.querySelector("#registration-status");
  const registrationDialog = document.querySelector("#registration-dialog");
  const registrationDialogTitle = document.querySelector("#registration-dialog-title");
  const registrationDialogMessage = document.querySelector("#registration-dialog-message");
  const registrationDialogClose = document.querySelector("#registration-dialog-close");

  if (phoneInput instanceof HTMLInputElement) {
    phoneInput.addEventListener("input", () => {
      const selectionStart = phoneInput.selectionStart ?? phoneInput.value.length;
      const digitsBeforeCaret = phoneInput.value
        .slice(0, selectionStart)
        .replace(/\D/g, "")
        .replace(/^421/, "").length;
      const digits = phoneInput.value.replace(/\D/g, "");
      const nationalNumber = (digits.startsWith("421") ? digits.slice(3) : digits).slice(0, 9);
      phoneInput.value = `+421${nationalNumber}`;
      const caretPosition = Math.min(phoneInput.value.length, 4 + digitsBeforeCaret);
      phoneInput.setSelectionRange(caretPosition, caretPosition);
    });
  }

  if (registrationDialog instanceof HTMLDialogElement) {
    registrationDialog.addEventListener("close", () => {
      const firstInvalidField = registrationForm.querySelector(":invalid");
      if (firstInvalidField instanceof HTMLElement) {
        firstInvalidField.focus();
      }
    });
  }

  photoInputs.forEach((input) => {
    input.addEventListener("change", () => {
      input.setCustomValidity("");
      const photo = input.files?.[0];
      if (!photo) {
        return;
      }

      if (!["image/jpeg", "image/png"].includes(photo.type)) {
        input.setCustomValidity("Vyberte fotografiu vo formáte JPG alebo PNG.");
      } else if (photo.size > 5 * 1024 * 1024) {
        input.setCustomValidity("Každá fotografia môže mať najviac 5 MB.");
      }
    });
  });

  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!registrationForm.checkValidity()) {
      if (registrationDialog instanceof HTMLDialogElement) {
        registrationDialog.classList.add("is-error");
        if (registrationDialogTitle) {
          registrationDialogTitle.textContent = "Skontrolujte údaje";
        }
        if (registrationDialogMessage) {
          registrationDialogMessage.textContent = "Niektoré povinné údaje chýbajú alebo nie sú správne. Doplňte označené polia a skúste to znova.";
        }
        if (registrationDialogClose) {
          registrationDialogClose.textContent = "Doplniť údaje";
        }
        registrationDialog.showModal();
      }
      return;
    }

    const formData = new FormData(registrationForm);
    const details = [
      ["Meno", "meno"],
      ["Priezvisko", "priezvisko"],
      ["E-mail", "email"],
      ["Telefón", "telefon"],
      ["Zraz", "zraz"],
      ["Vozidlo", "vozidlo"],
    ].map(([label, name]) => `${label}: ${formData.get(name)}`);
    const photoNames = Array.from(photoInputs)
      .filter((input) => input.files?.[0])
      .map((input) => `${input.name}: ${input.files[0].name}`);
    const body = [
      ...details,
      "",
      "Vybrané fotografie (priložte ich ručne k e-mailu):",
      ...photoNames,
    ].join("\n");
    const subject = encodeURIComponent("Registrácia na zraz Petrolheadi");
    const message = encodeURIComponent(body);

    if (registrationStatus) {
      registrationStatus.textContent = "E-mailová správa sa pripravuje. Na odoslanie registrácie ju ešte potvrďte vo svojej e-mailovej aplikácii.";
    }

    window.location.href = `mailto:petrolheadivychod@gmail.com?subject=${subject}&body=${message}`;

    if (registrationDialog instanceof HTMLDialogElement) {
      registrationDialog.classList.remove("is-error");
      if (registrationDialogTitle) {
        registrationDialogTitle.textContent = "Registrácia je pripravená";
      }
      if (registrationDialogMessage) {
        registrationDialogMessage.textContent = "Skontrolujte otvorenú e-mailovú správu, priložte fotografie a odošlite ju. Po odoslaní bude vaša registrácia čakať na schválenie.";
      }
      if (registrationDialogClose) {
        registrationDialogClose.textContent = "Rozumiem";
      }
      registrationDialog.showModal();
    }
  });
}
