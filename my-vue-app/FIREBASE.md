# Área do cliente com Firebase

1. Crie um projeto em https://console.firebase.google.com e um app **Web**.
2. **Authentication** > Sign-in method > ative **E-mail/senha**. Desative o cadastro
   público (os clientes são criados por você em Authentication > Users > Adicionar usuário).
3. **Firestore Database** > crie o banco e cole o conteúdo de `firestore.rules` em Regras > Publicar.
4. Copie `.env.example` para `.env.local` e preencha com a config do app Web.
   Na Vercel, cadastre as mesmas 4 variáveis em Settings > Environment Variables.
5. Em Authentication > Settings > Domínios autorizados, adicione o domínio do site.
6. Para cada cliente: crie o usuário no Authentication, copie o **UID** e crie o documento
   `financiamentos/<UID>` no Firestore com os campos abaixo (mesmos nomes do modo demo,
   veja `src/portal/demoApi.js`):

   contrato, banco, veiculo{modelo,ano,placa,cor}, valorTotal, valorPago,
   parcelasTotal, parcelasPagas, valorParcela, proximoVencimento ("AAAA-MM-DD"),
   etapas[{titulo,descricao,data,status: concluida|atual|pendente}],
   parcelas[{n,vencimento,valor,status: paga|aberta|futura}], documentos[{nome,tipo}]
