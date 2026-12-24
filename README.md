<div align="center">

# Alvo na Mata

**Jogo de tiro visto de cima: sobreviva às três fases e derrote os javalis da mata.**

[**Jogar agora →**](https://cyberkruk.github.io/alvo-na-mata/)

![HTML](https://img.shields.io/badge/HTML-0b1512?style=flat-square&logo=html5&logoColor=3ddc6a)
![CSS](https://img.shields.io/badge/CSS-0b1512?style=flat-square&logo=css3&logoColor=3ddc6a)
![JavaScript](https://img.shields.io/badge/JavaScript-0b1512?style=flat-square&logo=javascript&logoColor=3ddc6a)

<img src="imagens/inicio.jpg" alt="Tela inicial do jogo Alvo na Mata" width="100%">

</div>

---

## Sumário

1. [Sobre o projeto](#sobre-o-projeto)
2. [Como jogar](#como-jogar)
3. [As fases](#as-fases)
4. [Como funciona por dentro](#como-funciona-por-dentro)
5. [Como rodar](#como-rodar)

---

## Sobre o projeto

O **Alvo na Mata** foi desenvolvido como trabalho da faculdade, no **primeiro período do curso de Ciência da Computação**.

A primeira versão foi feita no [Scratch](https://scratch.mit.edu/projects/1323965780). Este repositório traz o jogo reescrito em JavaScript, para rodar direto no navegador.

---

## Como jogar

| Ação | Controle |
|---|---|
| Andar | `W` `A` `S` `D` |
| Mirar | Mouse |
| Atirar | Botão esquerdo (segure para atirar em sequência) |
| Começar e voltar ao início | `Espaço` ou clique |

- Você começa cada fase com **5 vidas**.
- Encostar em um javali tira vida.
- Os **kits médicos** que aparecem no mapa recuperam 1 vida.
- Abata **16 javalis** para passar de fase.

O jogo foi feito para computador, com teclado e mouse.

---

## As fases

### Fase 1: filhotes

Cada encostada tira 1 vida.

<img src="imagens/fase-1.jpg" alt="Fase 1, na clareira" width="100%">

### Fase 2: javalis adultos

A mata escurece, e cada encostada tira 2 vidas.

<img src="imagens/fase-2.jpg" alt="Fase 2, na mata escura" width="100%">

### Fase 3: chefes

Os javalis de guerra, no terreno coberto de névoa.

<img src="imagens/fase-3.jpg" alt="Fase 3, no terreno com névoa" width="100%">

### Outras telas

<table>
  <tr>
    <td width="50%"><img src="imagens/tutorial.jpg" alt="Tela de instruções"></td>
    <td width="50%"><img src="imagens/aviso-fase.jpg" alt="Aviso de início da primeira fase"></td>
  </tr>
  <tr align="center">
    <td>Instruções</td>
    <td>Início da caçada</td>
  </tr>
  <tr>
    <td><img src="imagens/derrota.jpg" alt="Tela de Game Over"></td>
    <td><img src="imagens/vitoria.jpg" alt="Tela de vitória"></td>
  </tr>
  <tr align="center">
    <td>Game Over</td>
    <td>Vitória</td>
  </tr>
</table>

---

## Como funciona por dentro

- **Sem bibliotecas.** O jogo usa apenas o `canvas` do navegador.
- **Passo fixo de 30 atualizações por segundo**, para a velocidade ser a mesma em qualquer monitor.
- **Estados de tela** controlam menu, instruções, aviso de fase, partida, derrota e vitória.
- **Fases e inimigos descritos em tabelas**, então dá para ajustar dano, tamanho e música em um só lugar.

```
index.html          página do jogo
style.css           ajuste do canvas à tela
js/jogo.js          regras, desenho e controles
assets/             imagens e sons
testes/             testes das regras principais
```

---

## Como rodar

Baixe o repositório e abra o `index.html` no navegador. Não precisa instalar nada.

Para rodar os testes (com Node.js instalado):

```
node --test
```

---

<div align="center">

Feito por [Cyber Kruk](https://github.com/CyberKruk).

</div>
