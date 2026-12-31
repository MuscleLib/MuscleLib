![image](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white) ![image](https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white) ![image](https://img.shields.io/badge/Node%20js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![image](https://img.shields.io/badge/Express%20js-000000?style=for-the-badge&logo=express&logoColor=white)

# Muscle Lib

Este projeto visa auxiliar iniciantes em musculação a descobrir novos exercícios e entender suas funcionalidades. Ele oferece uma lista de exercícios divididos por grupos musculares, além de explicações detalhadas sobre cada movimento.

## Funcionalidades

- **Biblioteca de Exercícios**: Visualização de uma lista de exercícios com informações detalhadas.
- **Animações**: 274 exercícios têm uma animação em 3D, carregada só quando a pessoa pede, com o crédito e a licença no próprio cartão.
- **Pesquisa e Filtros**: Ferramenta de pesquisa com busca rápida e filtragem de exercícios.
- **Modo Claro/Escuro**: O usuário pode alternar entre temas claro e escuro.
- **Escolha de Tema Personalizado**: Opções de temas coloridos para personalizar a aparência do site.
- **Responsividade**: O layout é adaptável para diferentes tamanhos de tela, proporcionando uma boa experiência em dispositivos móveis e desktop.
- **Idiomas**: Interface e conteúdo dos exercícios disponíveis em português, inglês e espanhol.

## Tecnologias Usadas

- **Frontend**:
  - HTML5
  - CSS3
  - JavaScript
  - Bootstrap (para o layout responsivo)
  - FontAwesome (para os ícones)

- **Backend**:
  - Node.js
  - Express

## Como Rodar o Projeto

### Pré-requisitos

- **Node.js** (versão 22 ou superior)

### Instruções

1. Clone o repositório:

   ```bash
   git clone https://github.com/MuscleLib/MuscleLib.git
   cd MuscleLib
   ```

2. Instale as dependências:

   ```bash
   npm ci
   ```

3. Inicie o site:

   ```bash
   npm run dev
   ```

Abra o navegador e acesse `http://localhost:3000`. Para usar outra porta, copie `.env.example` para `.env` e mude `PORT`.

### API

O servidor deste repositório só entrega as páginas. Os exercícios vêm da [MuscleLib API](https://github.com/MuscleLib/musclelib-api), um serviço separado.

| Ambiente | API usada |
|---|---|
| Produção | `https://libapi.vercel.app`, definida em `public/js/config.js` |
| Local | A mesma de produção, sem configurar nada |
| Local, com a sua API | `API_URL=http://localhost:5000` no `.env` |

O site publicado na Vercel é estático e não lê o `.env`: para mudar a API de produção, edite `public/js/config.js`.

## Testes

```bash
npx playwright install chromium   # só na primeira vez
npm test
```

`npm test` roda tudo. `npm run test:unit` roda só os testes de código, e `npm run test:browser`, só os que abrem o navegador. Nenhum deles usa a API de verdade. Para usar um navegador já instalado, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. O GitHub Actions roda a mesma suíte em cada pull request.

## Como Contribuir

1. Fork este repositório.
   
2. Crie uma nova branch para suas alterações:
   ```bash
   git checkout -b minha-nova-feature
   ```
3. Faça suas alterações e commite-as:
   ```bash
   git commit -m "Adicionando uma nova funcionalidade"
   ```
4. Faça push para sua branch:
   ```bash
   git push origin minha-nova-feature
   ```
5. Abra um pull request no GitHub.

## Licença

Distribuído sob a Licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais informações. As animações têm [licenças próprias](https://github.com/MuscleLib/musclelib-api/blob/main/animations/LICENSE.md), que pedem o crédito visível.

---

**MuscleLib** é uma ferramenta útil para quem deseja aprimorar a experiência no treino de musculação, com uma interface fácil e intuitiva. Agradecemos a colaboração de todos os contribuintes!