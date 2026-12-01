(() => {
	const installAsciiBackdrop = async () => {
		if (document.getElementById("ascii-anime-backdrop")) return;

		try {
			const response = await fetch("/anime-girl.txt", { cache: "no-store" });
			if (!response.ok) return;

			const backdrop = document.createElement("div");
			backdrop.id = "ascii-anime-backdrop";
			backdrop.setAttribute("aria-hidden", "true");

			const art = document.createElement("pre");
			art.textContent = (await response.text()).trimEnd();
			backdrop.append(art);
			document.body.prepend(backdrop);
		} catch {
			return;
		}
	};

	const makeLink = (label, host, port, protocol, pathname, serviceName, style) => {
		const link = document.createElement("a");
		link.className = `service-access-link service-access-${style}`;
		const path = (pathname && pathname !== "/") ? pathname : "";
		link.href = `${protocol}//${host}:${port}${path}`;
		link.target = "_blank";
		link.rel = "noreferrer";
		link.textContent = label;
		link.setAttribute("aria-label", `${serviceName} via ${label}`);
		return link;
	};

	const addAccessControls = () => {
		document.querySelectorAll(".service[data-name]").forEach((service) => {
			const card = service.querySelector(".service-card");
			const primaryLink = service.querySelector("a.service-title-text");
			if (!card || !primaryLink || card.dataset.accessReady) return;

			let serviceUrl;
			try {
				serviceUrl = new URL(primaryLink.href);
			} catch {
				return;
			}

			const localIp = service.id.match(/^access--[a-z0-9-]+--((?:\d{1,3}\.){3}\d{1,3})$/)?.[1];
			if (!serviceUrl.port || !localIp) return;

			const control = document.createElement("div");
			control.className = "service-access-control";

			const toggle = document.createElement("button");
			toggle.className = "service-access-toggle";
			toggle.type = "button";
			toggle.setAttribute("aria-expanded", "false");
			toggle.setAttribute("aria-label", `Show connection options for ${service.dataset.name}`);
			toggle.innerHTML = '<span>ACCESS</span><span class="service-access-toggle-mark" aria-hidden="true">+</span>';

			const links = document.createElement("div");
			links.className = "service-access-links";
			links.append(
				makeLink("LOCALHOST", "localhost", serviceUrl.port, serviceUrl.protocol, serviceUrl.pathname, service.dataset.name, "local"),
				makeLink("TAILSCALE", serviceUrl.hostname, serviceUrl.port, serviceUrl.protocol, serviceUrl.pathname, service.dataset.name, "tailnet"),
				makeLink("LAN", localIp, serviceUrl.port, serviceUrl.protocol, serviceUrl.pathname, service.dataset.name, "lan"),
			);

			toggle.addEventListener("click", (event) => {
				event.stopPropagation();
				const isOpen = card.classList.toggle("service-access-open");
				toggle.setAttribute("aria-expanded", String(isOpen));
				toggle.querySelector(".service-access-toggle-mark").textContent = isOpen ? "-" : "+";
			});

			control.append(toggle, links);
			card.append(control);
			card.dataset.accessReady = "true";
		});
		const touchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches || navigator.maxTouchPoints > 0;
		document.documentElement.classList.toggle("touch-device", touchDevice);
	};

	installAsciiBackdrop();
	addAccessControls();
	new MutationObserver(addAccessControls).observe(document.body, {
		childList: true,
		subtree: true,
	});

	document.addEventListener("click", (event) => {
		if (event.target.closest(".service-access-control")) return;
		document.querySelectorAll(".service-access-open").forEach((card) => {
			card.classList.remove("service-access-open");
			const toggle = card.querySelector(".service-access-toggle");
			if (!toggle) return;
			toggle.setAttribute("aria-expanded", "false");
			toggle.querySelector(".service-access-toggle-mark").textContent = "+";
		});
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape") document.body.click();
	});
})();
