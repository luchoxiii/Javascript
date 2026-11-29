# 🏺 MATH PHARAOH — Aventura Matemática no Antigo Egito

> 🌐 **Idiomas / Languages:** [Español](README.md) | [English](README.en.md) | **Português**

**MATH PHARAOH** é um jogo educativo 2D de plataforma e aventura ambientado no Antigo Egito, desenvolvido inteiramente com **HTML5 Canvas, CSS3 e JavaScript moderno (ES6+)** sem dependências externas. Ele funciona diretamente no navegador em computadores, tablets e celulares.

---

## ✨ Principais Recursos

- **Motor 2D fluido em HTML5 Canvas**: personagem animado (Jovem Faraó), câmera rolável, cenários egípcios com paralaxe, tochas animadas, plataformas móveis, armadilhas, inimigos e partículas.
- **Motor matemático automático e progressivo**:
  - Adições, subtrações, multiplicações, divisões exatas (sempre com resultados inteiros), operações combinadas e desafios de lógica.
  - 4 alternativas únicas por questão, validação instantânea, dicas passo a passo e bônus por sequência de acertos.
- **5 Mundos e 15 Níveis**:
  1. 🏜️ **Deserto das Matemáticas** — Adições e subtrações básicas
  2. 🏛️ **Templo das Somas** — Adições e subtrações avançadas
  3. 🔺 **Pirâmide das Multiplicações** — Tabuadas e multiplicações
  4. 🕯️ **Catacumbas das Divisões** — Divisões exatas
  5. 👑 **Câmara Secreta do Faraó** — Operações combinadas e lógica
- **Áudio procedural com Web Audio API**: efeitos sonoros e trilha ambiente em escala egípcia (*frígia dominante*), com controles independentes de efeitos e música.
- **Salvamento automático no `LocalStorage`**: armazena mundos e níveis desbloqueados, estrelas, pontuação total, recorde pessoal, moedas, exercícios resolvidos, precisão e melhor sequência.
- **Responsivo e pronto para dispositivos móveis**: detecção automática de telas sensíveis ao toque e botão rápido no HUD para exibir ou ocultar os controles táteis.

---

## 🚀 Como Executar o Jogo

Não requer instalação nem servidor externo:

1. Baixe ou clone a pasta do projeto.
2. Dê um clique duplo em **`index.html`** para abrir no seu navegador (Chrome, Edge, Firefox, Safari).
3. *(Opcional)* Você também pode executá-lo com qualquer servidor estático local, por exemplo:
   ```bash
   npx serve .
   ```

---

## 🎮 Controles

| Ação | Teclado | Celular / Tablet |
| :--- | :--- | :--- |
| Mover para a esquerda | `←` ou `A` | Botão tátil `◀` |
| Mover para a direita | `→` ou `D` | Botão tátil `▶` |
| Pular | `Espaço`, `↑` ou `W` | Botão tátil `▲` |
| Responder desafio | Clique ou teclas `1` `2` `3` `4` | Toque na opção |
| Usar dica | Clique ou tecla `H` | Botão `💡 Usar Pista` |
| Pausar / Retomar | `P` ou `Esc` | Botão `⏸️` no HUD |

---

## 📁 Estrutura do Projeto

```text
03-mathpharol/
├── index.html              # Telas, HUD e modais do jogo
├── style.css               # Tema egípcio, animações e layout responsivo
├── README.md               # Documentação em Espanhol
├── README.en.md            # Documentação em Inglês
├── README.pt.md            # Documentação em Português
├── assets/
│   ├── images/
│   │   └── icon.svg        # Ícone vetorial do jogo
│   └── sounds/
│       └── README.txt      # Nota sobre áudio procedural (Web Audio API)
└── js/
    ├── storage.js          # Persistência automática no LocalStorage
    ├── audio.js            # Sintetizador Web Audio API (SFX e música)
    ├── mathGenerator.js    # Gerador de exercícios, dicas e alternativas
    ├── levels.js           # Definição dos 5 mundos e 15 níveis
    ├── player.js           # Física, colisões e animação do jogador
    ├── enemies.js          # IA de patrulha e renderização de 5 inimigos
    ├── game.js             # Loop principal, câmera, renderização e colisões
    ├── ui.js               # Navegação de telas, HUD, modais e controles
    └── main.js             # Ponto de entrada e integração dos módulos
```

---

## 🧩 Como Expandir o Jogo

- **Adicionar novos mundos ou níveis**: adicione novos objetos ao array `WORLDS` em `js/levels.js` usando o auxiliar `buildLevel(...)`.
- **Adicionar novos tipos de exercícios**: crie um método gerador em `js/mathGenerator.js` e registre-o em `generate()` e `pickTypeForWorld()`.
- **Adicionar novos inimigos**: defina dimensões e pontuação em `ENEMY_SPECS` e implemente o método de desenho em `js/enemies.js`.

---

## 📄 Licença

Projeto educacional de código aberto. Sinta-se livre para modificar, expandir e utilizar para estudo e ensino.
