// Responsivo - Oculta em resoluções menores que 1280px
window.addEventListener('load', function() {
  const resolution = 1280;

  function checkResolution() {
    const body = document.querySelector('body');
    const html = document.querySelector('html');

    if (window.innerWidth < resolution) {
      body.innerHTML = `
        <style>
          body { 
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            text-align: center;
            flex-direction: column;
          }
          h1 { color: #4d4d4d; }
          .anchor { 
            margin-top: 20px; 
            color: #0052cc;
            text-decoration: none;
          }
        </style>
        <div>
          <h1>Resolução não suportada!</h1>
          <p>Por favor, abra em uma tela com pelo menos ${resolution}px de largura</p>
          <a class="anchor" href="https://www.instagram.com/codansoficial">
            Siga @codans nas redes sociais
          </a>
        </div>
      `;
    }
  }

  // Verificar na carga
  checkResolution();

  // Verificar ao redimensionar
  window.addEventListener('resize', checkResolution);
});
}

// Builders
function createHeader(body) {
  const HTMLContentNative = {
    1: body.querySelector(':nth-child(1)'),
  };

  return factoryBuilder(HTMLContentNative, body);
}

function createWrapper(body) {
  const HTMLContentNative = {
    1: body.querySelector(':nth-child(2)'),
    2: body.querySelector(':nth-child(3)'),
  };

  return factoryBuilder(HTMLContentNative, body);
}

// TODO: New bug [for some reason :nth-child is not starting from the root of the body automatically]
function createFooter(body) {
  const HTMLContentNative = {
    1: document.querySelector('body > :nth-child(4)'),
    2: document.querySelector('body > :nth-child(5)'),
    3: document.querySelector('body > :nth-child(6)'),
  }

  return factoryBuilder(HTMLContentNative, body);
}

// Resolve SVG to /download button
function additionalImageFunction(content) {
  let OSName = "Unknown";
  if (navigator.userAgent.indexOf("Win") != -1) OSName = "Windows";
  if (navigator.userAgent.indexOf("Mac") != -1) OSName = "Mac";
  if (navigator.userAgent.indexOf("X11") != -1) OSName = "UNIX";
  if (navigator.userAgent.indexOf("Linux") != -1) OSName = "Linux";
  if (navigator.userAgent.indexOf("Android") != -1) OSName = "Android";
  if (navigator.userAgent.indexOf("Like Mac") != -1) OSName = "iOS";

  // Builder
  function sourceVectorBuilder(element, resolve, reject) {
    fetch(element.src).then((data) => {
      data.text().then((text) => {
          const source = document.createElement('i');
          const removeScript = text.substr(text.search('<!-- Code injected by live-server -->'),
            text.search('</script>'));
          source.innerHTML = text.replace(removeScript, '</svg>');
          return resolve({html: source, element});
        }).catch((error) => reject(error));
    }).catch((error) => reject(error));
  }

  /**
   * This promise will read the SVG file into the /img folder
   * and render it into the HTML element of type button.
   */
  if (content[0]?.nodeName) {
    return new Promise((resolve, reject) => {
      content.forEach((element) => {
        if (element.nodeName === 'IMG')
          return sourceVectorBuilder(element, resolve, reject);
        if (element.nodeName === 'A' &&
          element.firstChild.data.search('Baixar para') !== -1)
        element.innerText = `Baixar para ${OSName}`;
      });
    });
  } else {
    return new Promise((resolve, reject) => {
      return sourceVectorBuilder(content, resolve, reject);
    });
  }
}

function createToggleMode() {
  const context = {
    items: [],
    time: {
      default: 0,
      changed: false,
    },
    seems: false,
    component: [],
    to(time) {
      this.time.default = time;
      this.time.changed = true;
      return this;
    },
    document(document) {
      this.component = document;
      return this;
    },
    build(fnCallback) {
      for (const iterator in this.component) {
        if (!this.time.changed) {
          this.items.push(this.items[iterator]);
          this.component[iterator].classList.add(this.items[iterator]);
        }
        if (this.time.changed) {
          if (this.time.default > iterator) {
            this.items.push(this.items[iterator]);
            this.component[iterator].classList.add(this.items[iterator]);
          }
        }
        
        for (const key of this.component[iterator].childNodes) {
          if (fnCallback)
            fnCallback(this.stop, key, Number.parseInt(iterator)+1);
        }
      }
    }
  }

  /**
   * Object responsible for the factory function that will
   * define the type of switch between data.
   */
  return Object.defineProperties(context, {
    stop: {
      configurable: true,
      enumerable: false,
      writable: false,
      value() {
        this.seems = !this.seems;
        return this;
      }
    },
    create: {
      configurable: true,
      enumerable: true,
      writable: false,
      value(...items) {
        this.items = items;
        return this;
      },
    }
  });
}

/**
 * Here are the constructors of all elements
 * belonging to the styleSheet function.
 */
function onSelectorManager(scope) {
  return Object.defineProperty(scope, 'add', {
    configurable: true,
    enumerable: true,
    writable: false,
    value([node, content, next], body) {
      return {
        header() {
          const [header, logo] = node;

          content.item.filter((item) => (
            additionalImageFunction(item)
              .then((data) => (
                body.removeChild(item) &&
                logo.appendChild(data.html) &&
                header.appendChild(logo)
              ))
              .catch((error) => console.error(error))
          ));

          return next({ toInside: header });
        },
        wrapper() {
          const [wrapper, account, container] = node;

          const [title] = content.item.filter((item) => item.nodeName == 'H1');
          const [form] = content.item.filter((item) => item.nodeName == 'FORM');

          title.classList.add('account-title');
          form.classList.add('account-form');

          account.appendChild(title);
          container.appendChild(form);
          account.appendChild(container);
          wrapper.appendChild(account);

          form.querySelector('span').classList.add('login-separator');
          form.querySelectorAll('button').forEach((item) => item.classList.add('oauth-button'));

          return next({ toInside: wrapper });
        },
        footer() {
          const [footer, atlassian, background] = node;

          const [
            logo,
            analytics,
            interactive,
          ] = content.item.filter((item) => item.nodeName == 'IMG');

          analytics.classList.add('left-large');
          interactive.classList.add('right-large');

          atlassian.appendChild(logo);
          background.appendChild(analytics);
          background.appendChild(interactive);
          footer.appendChild(atlassian);
          footer.appendChild(background);

          return next({ toInside: footer });
        },
      };
    },
  });
}
