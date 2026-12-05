# Clínica de Psicologia – Sistema de Gestão

Aplicação web (HTML + CSS + JavaScript no navegador, Node.js + Express no servidor) para gerenciar
**cadastro de clientes, prontuários, atendimentos, financeiro e relatórios** de uma clínica de psicologia.

Todos os dados ficam em **arquivos `.txt`** (conteúdo em JSON), sem banco de dados.

---

## 1. Instalação e execução no Windows

**Requisito:** [Node.js](https://nodejs.org) versão 18 ou superior (recomendado: LTS).

### Jeito mais simples
1. Extraia a pasta `ClinicaPsicologia` (por exemplo, em `C:\ClinicaPsicologia`).
2. Dê dois cliques em **`iniciar.bat`**.
   Na primeira vez ele instala as dependências (a pasta `node_modules` já vem incluída, então normalmente não precisa de internet) e abre o navegador em `http://localhost:3000`.
3. Para encerrar, feche a janela preta ou pressione `Ctrl + C`. Um backup é criado ao encerrar.

### Pelo terminal (PowerShell ou Prompt de Comando)
```bat
cd C:\ClinicaPsicologia
npm install
npm start
```
Depois acesse **http://localhost:3000**.

### Usuários iniciais (criados na primeira execução)
| Perfil | Usuário | Senha provisória |
|---|---|---|
| Administrador | `admin` | `Admin@123` |
| Psicólogo(a) (vinculado ao profissional de exemplo) | `psicologo` | `Psi@12345` |
| Financeiro | `financeiro` | `Fin@12345` |

**No primeiro acesso o sistema obriga a troca da senha.** Depois, em *Administração* você cadastra os profissionais reais, cria os usuários da equipe e desativa os usuários/profissional de exemplo.

---

## 2. Perfis de acesso

| Recurso | Administrador | Psicólogo | Financeiro |
|---|:-:|:-:|:-:|
| Cadastro de clientes (ver/criar/editar) | ✔ | ✔ | só leitura, dados mínimos |
| Excluir cliente (sem vínculos) | ✔ | – | – |
| Prontuário e atendimentos (conteúdo clínico) | **–** | ✔ (responsável ou autorizado) | – |
| Financeiro | ✔ | – | ✔ |
| Relatórios | pacientes, atendimentos, financeiro | pacientes e **seus** atendimentos | financeiro |
| Profissionais, usuários, auditoria, backup | ✔ | – | – |

O administrador **não** enxerga o conteúdo clínico (sigilo profissional). O psicólogo responsável pelo prontuário pode autorizar colegas (botão *Acessos*).

---

## 3. Módulos

1. **Clientes** – cadastro completo, código automático (`CLI-0001`), idade calculada, validação de CPF/e-mail/telefone, CEP com preenchimento automático (ViaCEP, opcional), busca por nome/CPF/código, bloqueio de CPF duplicado, menor de idade exige responsável, histórico de atendimentos e atalho para o prontuário. A exclusão exige confirmação e é **bloqueada** se existir prontuário, atendimento ou lançamento financeiro (nesses casos, use o status *Inativo*).
2. **Prontuário** – dados clínicos, registro de sessões (data, horário, profissional, modalidade, duração, evolução, observações, próxima sessão), filtros por período/situação, ordem cronológica, impressão, **histórico de alterações (antes/depois, quem e quando)**. Não existe exclusão de prontuário nem de atendimento. Informar “próxima sessão” em uma sessão realizada cria o agendamento. Conflito de horário do mesmo profissional é bloqueado.
3. **Financeiro** – lançamento de cobrança (valor, desconto, total calculado), vínculo opcional com o atendimento, registro de pagamento, edição, cancelamento (com motivo), filtros (paciente, profissional, período, situação), valores em aberto calculados e histórico financeiro individual para impressão. *Vencido* é calculado automaticamente (pendente com vencimento passado).
4. **Relatórios** – pacientes, atendimentos e financeiro, com filtros (data inicial/final, paciente, profissional), gráficos, **exportação CSV** (abre direto no Excel) e **impressão**.

O **Início** mostra: total de pacientes, atendimentos realizados no mês, agendados, pagamentos pendentes e faturamento mensal (valores recebidos no mês).

---

## 4. Estrutura de pastas

```
ClinicaPsicologia/
├─ iniciar.bat              inicia o sistema no Windows
├─ server.js                ponto de entrada (HTTP/HTTPS)
├─ package.json
├─ server/
│  ├─ app.js                Express, segurança, rotas, seed inicial
│  ├─ storage.js            leitura/gravação dos .txt, fila, gravação atômica, backup, criptografia opcional
│  ├─ security.js           senhas (scrypt), sessões, perfis, auditoria, cabeçalhos
│  ├─ validators.js         CPF, e-mail, telefone, datas
│  ├─ util.js
│  └─ routes/               auth, clientes, prontuarios, financeiro, relatorios, dashboard, admin
├─ public/                  única pasta acessível pelo navegador
│  ├─ index.html
│  ├─ css/style.css
│  └─ js/                   app.js (núcleo), clientes.js, prontuarios.js, financeiro.js, relatorios.js, admin.js, boot.js
├─ dados/                   clientes.txt, prontuarios.txt, atendimentos.txt, financeiro.txt,
│                           profissionais.txt, usuarios.txt, auditoria.txt, historico.txt
├─ backups/                 cópias automáticas (uma subpasta por data/hora)
└─ test/integration.js      teste automatizado (npm test)
```

> A pasta `dados/` fica **fora** de `public/`: o servidor só entrega os arquivos de `public/`, e qualquer endereço terminado em `.txt` (ou `/dados`, `/backups`, `/server`) responde “Acesso negado”.

Relacionamentos (sempre por identificador único `id`): `prontuarios.clienteId → clientes.id`, `atendimentos.prontuarioId/clienteId`, `financeiro.clienteId/atendimentoId/profissionalId`, `usuarios.profissionalId`.

---

## 5. Backup e restauração

- Backups automáticos: ao iniciar, a cada 6 horas (`BACKUP_INTERVAL_HOURS`) e ao encerrar. Mantém os 60 mais recentes (`BACKUP_KEEP`). Também há o botão **Administração → Backups → Criar backup agora**.
- **Restaurar:** feche o sistema, copie os `.txt` da subpasta desejada de `backups/` para `dados/` e inicie novamente.
- **Importante:** copie a pasta `backups/` periodicamente para outro local (HD externo, nuvem segura). Backup no mesmo computador não protege contra perda do equipamento.
- Se algum `.txt` ficar ilegível, o sistema **não inicia sobrescrevendo** nada e informa qual arquivo restaurar.

---

## 6. Segurança, LGPD e normas do CFP

O que o sistema já faz:
- Login com senha armazenada com hash (scrypt + salt); troca obrigatória no primeiro acesso; bloqueio temporário após 5 tentativas erradas; sessão expira por inatividade (60 min, `SESSION_IDLE_MINUTES`).
- Controle de acesso por perfil no **servidor** (não apenas ocultando botões) e minimização de dados (financeiro vê só o necessário).
- **Auditoria** (`auditoria.txt`): logins, falhas, acessos negados, **cada visualização de prontuário**, criações, edições, pagamentos, backups.
- Prontuário: acesso restrito ao responsável/autorizados, histórico de alterações, sem exclusão.
- Arquivos de dados fora da área pública; cookies `HttpOnly` + `SameSite=Strict`; cabeçalhos de segurança (CSP, X-Frame-Options etc.); proteção contra CSRF e contra injeção de fórmulas no CSV.
- Gravação atômica dos `.txt` (sem corrupção em queda de energia) e fila por arquivo (sem gravações simultâneas).

O que **a clínica precisa providenciar** (não dá para resolver só com software):
- **HTTPS em produção.** Para uso em rede (além deste computador), defina `HOST=0.0.0.0`, `NODE_ENV=production` e informe o certificado (`HTTPS_KEY` e `HTTPS_CERT`) ou use um proxy reverso com TLS (Nginx, Caddy, IIS). Sem HTTPS, senhas e dados trafegam sem proteção na rede.
- **Criptografia em repouso (recomendado):** defina a variável `DATA_ENCRYPTION_KEY` com uma frase longa **antes** do primeiro uso; os `.txt` passam a ser gravados criptografados (AES-256-GCM). **Guarde a chave com segurança: sem ela os dados não podem ser lidos.** Também é recomendável ativar o BitLocker no disco.
- Proteção do computador/servidor (usuário Windows com senha, antivírus, atualizações, acesso físico restrito) e cópia dos backups fora do equipamento.
- Política de privacidade, base legal, consentimento e atendimento a pedidos de titulares (LGPD – Lei 13.709/2018). Pela Resolução CFP nº 05/2025, o prontuário é de acesso irrestrito ao usuário do serviço (ou a terceiro por ele autorizado): este sistema não tem portal do paciente, então o pedido é atendido pelo(a) psicólogo(a) (use o botão *Imprimir*).
- Guarda: a Resolução CFP nº 01/2009 fixa **mínimo de 5 anos** para o registro documental (prazos maiores podem se aplicar; confirme com o seu CRP). Por isso o sistema não permite excluir registros clínicos.
- Esta é uma ferramenta de apoio; a conformidade legal depende também de processos e orientação jurídica/do CRP.

---

## 7. Variáveis de ambiente (opcionais)

| Variável | Padrão | Função |
|---|---|---|
| `PORT` | `3000` | Porta do servidor |
| `HOST` | `127.0.0.1` | Endereço de escuta (`0.0.0.0` libera a rede local) |
| `NODE_ENV` | – | `production` ativa cookie `Secure` e HSTS |
| `HTTPS_KEY` / `HTTPS_CERT` | – | Caminhos do certificado para HTTPS direto |
| `DATA_ENCRYPTION_KEY` | – | Ativa criptografia dos `.txt` |
| `DATA_DIR` / `BACKUP_DIR` | `./dados` / `./backups` | Locais de dados e backups |
| `BACKUP_INTERVAL_HOURS` / `BACKUP_KEEP` | `6` / `60` | Rotina de backup |
| `SESSION_IDLE_MINUTES` | `60` | Inatividade até expirar a sessão |
| `TRUST_PROXY` | – | `1` quando atrás de proxy reverso |

Exemplo (PowerShell): `$env:HOST="0.0.0.0"; $env:DATA_ENCRYPTION_KEY="minha frase longa e secreta"; npm start`

Para trocar o nome exibido no cabeçalho, edite `CLINIC_NAME` no início de `public/js/app.js`.

---

## 8. Testes

`npm test` sobe o servidor com uma pasta temporária e executa 40 verificações: autenticação, perfis, inclusão, consulta, edição, exclusão, relacionamentos entre módulos, regras de negócio, relatórios, backup e **persistência após reiniciar o sistema**.

## 9. Limitações conhecidas / próximos passos

- Armazenamento em `.txt` é adequado para uma clínica pequena/média (milhares de registros). Para volume maior ou vários servidores, migre para um banco de dados — as rotas isolam o acesso em `server/storage.js`.
- Sessões ficam na memória do servidor: reiniciar o sistema desconecta os usuários.
- Não há agenda visual (calendário), envio de lembretes nem portal do paciente; a estrutura modular permite incluir.
