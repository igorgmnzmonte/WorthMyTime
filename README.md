# ⏳ WorthMyTime

![Badge Licença](https://img.shields.io/badge/License-MIT-green.svg)
![Badge HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![Badge CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Badge JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Badge Zero Dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-06525c)

> **Pare de gastar dinheiro. Comece a gastar o seu tempo de forma consciente.**

O **WorthMyTime** é uma calculadora que converte preços, financiamentos e assinaturas na única moeda que você não pode recuperar: **o seu tempo de vida**. Em vez de perguntar "isso cabe no meu bolso?", ela faz você perguntar "quantas horas da minha vida estou disposto a trabalhar por isso?".

![Página inicial do WorthMyTime](share.jpg)

---

## 🎯 O Problema

Muitas calculadoras financeiras mostram o impacto dos juros no saldo bancário, mas não geram um choque de realidade. É difícil visualizar o que significa pagar R$ 20.500 de juros num carro; é fácil entender o que significa **trabalhar 6,8 meses de graça para o banco**.

## ✨ Funcionalidades

Tudo parte de um **perfil** preenchido uma vez: salário mensal (líquido, ou bruto CLT, que a página converte em líquido pelas tabelas de 2026), escala (5x2, 6x1 ou 12x36), horas por dia, o trajeto de ida e volta e a unidade em que o tempo aparece (horas, dias ou meses). Com o trajeto preenchido, a página usa a sua **hora real**: o tempo no ônibus ou no trânsito também é tempo dado ao trabalho. O perfil vale para todas as ferramentas da página e fica salvo no seu navegador.

* **⏱️ Calculadora rápida:** digite um preço e veja quanto tempo de trabalho ele custa, em horas, dias de jornada e meses, e que porcentagem do seu salário mensal ele representa. Atalhos para iPhone 15 Pro, PlayStation 5, Nike Air Force 1 e combo Big Mac. O resultado vira um **card para os Stories** (1080 × 1920), desenhado no navegador; por padrão sem o preço, porque preço e horas juntos revelam quanto vale a sua hora.
* **🌍 Comparação com os EUA:** quantas vezes mais um brasileiro trabalha pelo mesmo produto que um americano ganhando US$ 15 por hora (valor editável). Escolha "Outro produto" para comparar preços atuais.
* **💳 A armadilha da parcela:** simule um financiamento pela Tabela Price ou pelo SAC com valor à vista, entrada, parcelas e juros ao mês. A barra separa o tempo que paga o bem do tempo que fica com o banco, a página compara os dois sistemas em horas, e a tabela mostra as primeiras parcelas: juros, quanto abate a dívida, saldo devedor e horas de trabalho só de juros.
* **🏷️ Os juros do "sem juros":** digite o preço à vista, o número de parcelas e o valor de cada uma, e veja a taxa embutida no parcelado, ao mês e ao ano, e quanto ela custa em horas. Com o rendimento da sua aplicação, a página diz se compensa pagar à vista ou parcelar.
* **💸 O ralo das assinaturas:** marque o que você paga todo mês, adicione ou remova serviços e veja o total em tempo de trabalho por ano, por mês, em dias de jornada e em porcentagem do salário. Cada serviço mostra o seu próprio custo anual em horas.
* **⏳ Lista de espera de 72 horas:** anote o que deu vontade de comprar e volte em três dias. Se ainda quiser, compre; se desistir, as horas de trabalho que a compra custaria entram no placar de **horas resgatadas**.
* **🚗 A velocidade real do carro:** combustível, IPVA, seguro, manutenção e perda de valor viram horas de trabalho, somadas às horas ao volante. Os quilômetros do ano divididos por esse total dão a velocidade real, num mostrador comparado com andar a pé e de bicicleta.
* **🧩 Extensão para o Chrome:** mostra o tempo de trabalho ao lado de cada preço na Amazon, no Mercado Livre, na Shopee, no AliExpress e, com permissão, em qualquer loja; sugere esperar 72 horas ao abrir o carrinho; e copia o perfil deste site. Código em [WorthMyTimeExtension](https://github.com/igorgmnzmonte/WorthMyTimeExtension).

---

## 🚀 Como Executar o Projeto

O **WorthMyTime** segue a filosofia *Zero Dependencies*: nada de npm, build ou backend. Tudo roda no navegador.

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/igorgmnzmonte/WorthMyTime.git
   cd WorthMyTime
   ```
2. **Sirva a pasta por HTTP** (os scripts de interface são módulos ES, que o navegador não carrega por `file://`):
   ```bash
   python3 -m http.server 8000
   ```
3. **Abra** `http://localhost:8000` no navegador.

Para rodar os testes da matemática (Node 22 ou mais novo, sem instalar nada):

```bash
node --test
```

Para publicar, o GitHub Pages serve a pasta como está, sem configuração.


## 🗂️ Estrutura

```
index.html    a página: abertura, calculadora com perfil, comparação, financiamento,
              sem juros, assinaturas, perguntas, extensão e fechamento
app.js        monta as ferramentas presentes na página
core/         funções puras, sem DOM, testadas com node --test
  calc.js       horas do mês, valor da hora, Price, SAC, taxa implícita, custo do carro
  tax.js        INSS e IRRF de 2026: do bruto CLT ao líquido
  wait.js       a contagem das 72 horas
  format.js     reais, porcentagens e números em pt-BR
state/store.js o estado no localStorage: pub/sub, versão e migração de formatos antigos
tools/        uma ferramenta por arquivo, cada uma com mount(store): perfil, calculadora,
              comparação, financiamento, sem juros, assinaturas, espera, carro e o card
app.css       a interface das ferramentas
tests/        os testes da matemática
assets/       o sistema de design: grade, tipografia, botões, movimento,
              o fundo animado da abertura e o contador dos números
favicon.svg   ícone da aba
share.jpg     imagem de prévia para links compartilhados
```

## 🎨 Design

* **Uma seção por tela:** cada ferramenta ocupa exatamente uma tela no desktop, com as mesmas margens do topo ao rodapé.
* **Paleta:** verde-petróleo `#06525c` sobre papel claro `#f7f9f8`, com verde e vermelho reservados para "o que paga o bem" e "o que vai para o banco".
* **Tipografia:** Gabarito nos títulos, Figtree no texto, DM Mono nos valores.
* **Movimento com propósito:** a abertura entra uma vez ao carregar, os números da comparação rolam como um odômetro, e botões e links respondem ao cursor. Com `prefers-reduced-motion`, tudo fica parado.
* **Responsivo e acessível:** testado de 320px a telas largas, com rótulos visíveis em todos os campos, navegação por teclado e contraste conferido.

## 📐 A matemática

**Horas de trabalho por mês**, considerando um mês de 30 dias:

| Escala | Dias trabalhados no mês |
| --- | --- |
| 5x2 | 30 ÷ 7 × 5 ≈ 21,4 |
| 6x1 | 30 ÷ 7 × 6 ≈ 25,7 |
| 12x36 | 15 plantões |

O valor da sua hora é `salário ÷ (dias × (horas por dia + trajeto))`, e o custo de qualquer coisa em tempo é `preço ÷ valor da hora`. Com R$ 3.000 na escala 5x2 e 8 horas por dia, a hora vale R$ 17,50; com 80 minutos de trajeto por dia, a hora real cai para R$ 15,00.

**Tabela Price** (Sistema Francês de Amortização), padrão na maioria dos financiamentos:

```
PMT = P × i × (1 + i)^n ÷ ((1 + i)^n − 1)
```

`P` é o valor financiado (à vista menos a entrada), `i` os juros ao mês e `n` o número de parcelas. O total pago é `PMT × n + entrada`, e os juros são o total pago menos o preço à vista. Em cada parcela, os juros do mês incidem sobre o saldo devedor e o restante abate a dívida.

Exemplo: um carro de R$ 50.000 em 48 parcelas a 1,5% ao mês sai por R$ 70.500. São R$ 20.500 de juros, ou 6,8 meses de trabalho com o perfil acima.

**Do bruto ao líquido (CLT, 2026):** o INSS é progressivo por faixa (7,5%, 9%, 12% e 14%) até o teto de R$ 8.475,55, pela Portaria Interministerial MPS/MF nº 13/2026. O IRRF usa a tabela progressiva mensal sobre o bruto menos o maior entre o INSS e o desconto simplificado de R$ 607,20, e depois a redução da Lei 15.270/2025: imposto zerado até R$ 5.000 de rendimento e redução de `978,62 − 0,133145 × rendimento` até R$ 7.350. O vale-transporte, se marcado, desconta 6%. R$ 3.000 brutos viram R$ 2.751,40. As tabelas ficam em `core/tax.js` e mudam todo ano.

**SAC** (Sistema de Amortização Constante): a dívida cai `P ÷ n` todo mês e os juros incidem sobre o saldo, então a parcela começa maior e diminui. No mesmo carro, a primeira parcela é R$ 1.791,67 e os juros somam R$ 18.375, R$ 2.125 a menos que na Price (121 horas).

**Taxa implícita do "sem juros":** a taxa `i` em que o valor presente das parcelas é igual ao preço à vista, `à vista = parcela × (1 − (1 + i)^−n) ÷ i`, encontrada por bisseção. R$ 1.799 à vista ou 10× de R$ 199,90 esconde 1,96% ao mês, ou 26,3% ao ano. Se a sua aplicação rende menos que isso, pague à vista.

**Velocidade real do carro** (a conta de Ivan Illich): `km por ano ÷ (horas dirigindo + custo anual ÷ valor da hora)`. Um carro de R$ 60.000 rodando 1.000 km por mês custa cerca de R$ 21.764 por ano; com a hora a R$ 17,50 e o trânsito a 25 km/h, são 480 horas ao volante e 1.244 horas de trabalho, ou **7 km/h**, pouco mais que andar a pé.

> O salário que você digita é usado como está. Use o líquido para um retrato mais fiel: INSS, imposto de renda e vale-transporte não são descontados.

## 🔒 Privacidade

O perfil, as assinaturas e a lista de espera ficam salvos só no `localStorage` do seu navegador, e o card dos Stories é desenhado nele. Nenhum valor digitado é enviado a servidor algum. A página usa o Google Analytics apenas para contar visitas. Com a extensão instalada, o perfil é copiado do `localStorage` do site para o armazenamento da extensão, dentro do próprio navegador.

## 🤝 Como Contribuir

Contribuições são muito bem-vindas! Se você tem ideias para novas calculadoras (ex.: "Aluguel vs. Compra" ou "Custo do Deslocamento") ou quer ajudar na extensão para Chrome:

1. Faça um fork do projeto.
2. Crie uma branch com a sua feature: `git checkout -b minha-nova-feature`
3. Faça o commit das mudanças: `git commit -m 'feat: adiciona nova calculadora'`
4. Envie para o seu repositório: `git push origin minha-nova-feature`
5. Abra um Pull Request.

## 📄 Licença

Este projeto está sob a licença MIT. Você é livre para usar, modificar e distribuir.

Nomes e logotipos de produtos citados (Netflix, Spotify, Chrome e outros) são marcas de seus donos.

Desenvolvido com ☕ e foco em educação financeira.
